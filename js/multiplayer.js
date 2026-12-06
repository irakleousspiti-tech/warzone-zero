// Hybrid Multiplayer Engine: Solo (Offline) + Online Room Code (Free MQTT-over-WSS) + Wi-Fi LAN (/api/lan)
// 100% Free, Zero external npm dependencies, works on PC Browser & Android APK!

const ONLINE_BROKERS = [
  'wss://broker.emqx.io:8084/mqtt',
  'wss://test.mosquitto.org:8081/mqtt'
];

const enc = new TextEncoder();
const dec = new TextDecoder();

function encodeVarLen(n) {
  const out = [];
  do {
    let b = n % 128;
    n = Math.floor(n / 128);
    if (n > 0) b |= 128;
    out.push(b);
  } while (n > 0);
  return out;
}

function encodeStr(str) {
  const bytes = enc.encode(str);
  return [(bytes.length >> 8) & 0xff, bytes.length & 0xff, ...bytes];
}

function buildMqttConnect(clientId) {
  const vh = [0x00, 0x04, 0x4d, 0x51, 0x54, 0x54, 0x04, 0x02, 0x00, 0x3c]; // MQTT 3.1.1, CleanSession, 60s
  const payload = encodeStr(clientId);
  const rem = encodeVarLen(vh.length + payload.length);
  return new Uint8Array([0x10, ...rem, ...vh, ...payload]);
}

function buildMqttSubscribe(packetId, topic) {
  const vh = [(packetId >> 8) & 0xff, packetId & 0xff];
  const payload = [...encodeStr(topic), 0x00]; // QoS 0
  const rem = encodeVarLen(vh.length + payload.length);
  return new Uint8Array([0x82, ...rem, ...vh, ...payload]);
}

function buildMqttPublish(topic, jsonStr) {
  const vh = encodeStr(topic);
  const payload = enc.encode(jsonStr);
  const rem = encodeVarLen(vh.length + payload.length);
  const out = new Uint8Array(1 + rem.length + vh.length + payload.length);
  let o = 0;
  out[o++] = 0x30; // PUBLISH QoS 0
  for (const b of rem) out[o++] = b;
  for (const b of vh) out[o++] = b;
  out.set(payload, o);
  return out;
}

export function generateRoomCode() {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let code = '';
  for (let i = 0; i < 5; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

export class MultiplayerManager {
  constructor(callbacks = {}) {
    this.cb = callbacks;
    this.myId = 'p_' + Math.random().toString(36).slice(2, 9);
    this.mode = 'solo'; // 'solo' | 'online' | 'lan'
    this.roomCode = '';
    this.isHost = false;
    this.connected = false;
    this.statusText = 'Offline (Μόνος)';

    this.peers = new Map(); // id -> peer data
    this.roomConfig = { mapId: 'dust2', gameMode: 'competitive', withBots: true, teamSize: 5 };
    this.outEvents = [];

    // Online WebSocket MQTT state
    this._ws = null;
    this._brokerIdx = 0;
    this._rxBuf = new Uint8Array(0);
    this._pingTimer = null;
    this._reconnectTimer = null;
    this._lobbyTimer = null;

    // LAN polling state
    this._lanInFlight = false;
    this._syncAcc = 0;
    this._seenEvents = new Set();
  }

  get topic() {
    return `cs3d_v15/room/${this.roomCode}`;
  }

  setStatus(connected, text) {
    this.connected = connected;
    this.statusText = text;
    this.cb.onStatus?.(connected, text, this.mode, this.roomCode);
  }

  disconnect() {
    if (this.connected && this.mode === 'online') {
      this._publishOnline({ t: 'e', from: this.myId, ev: 'leave', eid: this._nextEid(), data: { id: this.myId } });
    }
    clearInterval(this._pingTimer);
    clearTimeout(this._reconnectTimer);
    clearInterval(this._lobbyTimer);
    this._pingTimer = null;
    this._reconnectTimer = null;
    this._lobbyTimer = null;

    if (this._ws) {
      try {
        if (this._ws.readyState === WebSocket.OPEN) {
          this._ws.send(new Uint8Array([0xe0, 0x00])); // DISCONNECT
        }
        this._ws.onclose = null;
        this._ws.onerror = null;
        this._ws.onmessage = null;
        this._ws.close();
      } catch (_) {}
      this._ws = null;
    }

    this.peers.clear();
    this.outEvents.length = 0;
    this._seenEvents.clear();
    this.connected = false;
    this.isHost = false;
    this.cb.onPeersChanged?.(this.getPeerList());
  }

  setSoloMode() {
    this.disconnect();
    this.mode = 'solo';
    this.roomCode = '';
    this.setStatus(false, '🤖 Μόνος (100% Offline)');
  }

  createOnlineRoom(localInfo) {
    const code = generateRoomCode();
    this.joinOnlineRoom(code, true, localInfo);
    return code;
  }

  joinOnlineRoom(rawCode, asHost = false, localInfo = null) {
    const code = String(rawCode || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
    if (!code) return;
    this.disconnect();
    this.mode = 'online';
    this.roomCode = code;
    this.isHost = !!asHost;
    this._brokerIdx = 0;
    this._connectOnlineBroker(localInfo);

    // Heartbeat presence while waiting in Lobby
    this._lobbyTimer = setInterval(() => {
      if (this.mode === 'online' && this.connected) {
        const info = this.cb.getLocalLobbyState?.();
        if (info && !info.inMatch) {
          this._sendPresence(info);
        }
        this._pruneStalePeers();
      }
    }, 1000);
  }

  connectLan(localInfo = null) {
    this.disconnect();
    this.mode = 'lan';
    this.roomCode = 'WIFI-LAN';
    this.isHost = true; // Auto-determined dynamically by earliest/lowest ID if peers exist
    this.setStatus(false, '🟡 Σύνδεση σε Wi-Fi LAN...');

    const pollOnce = () => {
      if (this.mode !== 'lan') return;
      const info = this.cb.getLocalLobbyState?.() || localInfo;
      if (info && !info.inMatch) {
        this._pollLan(info);
      }
    };
    pollOnce();
    this._lobbyTimer = setInterval(pollOnce, 650);
  }

  _connectOnlineBroker(initialInfo) {
    if (this.mode !== 'online') return;
    const url = ONLINE_BROKERS[this._brokerIdx % ONLINE_BROKERS.length];
    this.setStatus(false, `🟡 Σύνδεση στο Δωμάτιο ${this.roomCode}...`);

    try {
      const ws = new WebSocket(url, ['mqtt']);
      ws.binaryType = 'arraybuffer';
      this._ws = ws;
      this._rxBuf = new Uint8Array(0);

      const failTimeout = setTimeout(() => {
        if (this._ws === ws && !this.connected) {
          try { ws.close(); } catch (_) {}
        }
      }, 6500);

      ws.onopen = () => {
        const cid = `cs3d_${this.myId}_${Math.floor(Math.random() * 999)}`;
        ws.send(buildMqttConnect(cid));
      };

      ws.onmessage = (evt) => {
        if (!(evt.data instanceof ArrayBuffer)) return;
        const chunk = new Uint8Array(evt.data);
        const merged = new Uint8Array(this._rxBuf.length + chunk.length);
        merged.set(this._rxBuf, 0);
        merged.set(chunk, this._rxBuf.length);
        this._rxBuf = merged;
        this._drainMqttPackets(clearTimeout.bind(null, failTimeout), initialInfo);
      };

      ws.onerror = () => {};

      ws.onclose = () => {
        clearTimeout(failTimeout);
        clearInterval(this._pingTimer);
        if (this.mode !== 'online') return;
        this.connected = false;
        this._brokerIdx++;
        this.setStatus(false, `🟠 Επανασύνδεση στο Δωμάτιο ${this.roomCode}...`);
        this._reconnectTimer = setTimeout(() => this._connectOnlineBroker(initialInfo), 1800);
      };
    } catch (_) {
      this._brokerIdx++;
      this._reconnectTimer = setTimeout(() => this._connectOnlineBroker(initialInfo), 2200);
    }
  }

  _drainMqttPackets(onConnectedHook, initialInfo) {
    while (this._rxBuf.length >= 2) {
      const typeByte = this._rxBuf[0];
      // Decode MQTT variable-length remaining length
      let mult = 1, remLen = 0, idx = 1, valid = false;
      while (idx < this._rxBuf.length && idx <= 4) {
        const b = this._rxBuf[idx++];
        remLen += (b & 127) * mult;
        if ((b & 128) === 0) { valid = true; break; }
        mult *= 128;
      }
      if (!valid || this._rxBuf.length < idx + remLen) break;

      const body = this._rxBuf.subarray(idx, idx + remLen);
      this._rxBuf = this._rxBuf.subarray(idx + remLen);
      const pktType = typeByte & 0xf0;

      if (pktType === 0x20) {
        // CONNACK
        onConnectedHook();
        if (body.length >= 2 && body[1] === 0) {
          this._ws?.send(buildMqttSubscribe(1, this.topic));
          this.setStatus(true, `🟢 Online • Δωμάτιο: ${this.roomCode}`);
          clearInterval(this._pingTimer);
          this._pingTimer = setInterval(() => {
            if (this._ws?.readyState === WebSocket.OPEN) {
              this._ws.send(new Uint8Array([0xc0, 0x00])); // PINGREQ
            }
          }, 20000);
          const info = this.cb.getLocalLobbyState?.() || initialInfo;
          if (info) this._sendPresence(info);
        }
      } else if (pktType === 0x30) {
        // PUBLISH
        if (body.length < 2) continue;
        const topicLen = (body[0] << 8) | body[1];
        const qos = (typeByte >> 1) & 0x03;
        const payloadStart = 2 + topicLen + (qos > 0 ? 2 : 0);
        if (payloadStart <= body.length) {
          const text = dec.decode(body.subarray(payloadStart));
          this._handleIncomingJson(text);
        }
      }
    }
  }

  _publishOnline(obj) {
    if (this._ws?.readyState === WebSocket.OPEN) {
      try {
        this._ws.send(buildMqttPublish(this.topic, JSON.stringify(obj)));
      } catch (_) {}
    }
  }

  _nextEid() {
    return `${this.myId}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  }

  sendEvent(ev, data = {}) {
    if (this.mode === 'solo') return;
    const msg = { t: 'e', from: this.myId, ev, eid: this._nextEid(), data };
    if (this.mode === 'online') {
      this._publishOnline(msg);
    } else if (this.mode === 'lan') {
      this.outEvents.push(msg);
    }
  }

  broadcastRoomConfig(cfg) {
    this.roomConfig = { ...this.roomConfig, ...cfg };
    if (this.isHost && this.mode !== 'solo') {
      this.sendEvent('cfg', this.roomConfig);
    }
  }

  broadcastMatchStart(cfg) {
    this.roomConfig = { ...this.roomConfig, ...cfg };
    this.sendEvent('start', this.roomConfig);
  }

  _sendPresence(info) {
    const pkt = {
      t: 's',
      id: this.myId,
      name: info.name,
      team: info.team,
      isHost: this.isHost,
      x: +(info.x || 0).toFixed(2),
      y: +(info.y || 0).toFixed(2),
      z: +(info.z || 0).toFixed(2),
      yaw: +(info.yaw || 0).toFixed(3),
      hp: info.hp ?? 100,
      alive: !!info.alive,
      weapon: info.weapon || 'm4a1s',
      firing: !!info.firing,
      crouch: !!info.crouch,
      grounded: info.grounded !== false,
      moveMode: info.moveMode || 'idle',
      inMatch: !!info.inMatch
    };
    if (this.isHost) pkt.roomCfg = this.roomConfig;
    this._publishOnline(pkt);
  }

  _handleIncomingJson(raw) {
    let msg;
    try { msg = JSON.parse(raw); } catch (_) { return; }
    if (!msg) return;

    if (msg.t === 's') {
      if (!msg.id || msg.id === this.myId) return;
      const now = Date.now();
      const prev = this.peers.get(msg.id);
      const changedMeta = !prev || prev.name !== msg.name || prev.team !== msg.team || prev.isHost !== msg.isHost || prev.inMatch !== msg.inMatch;
      this.peers.set(msg.id, { ...msg, lastSeen: now });

      if (msg.isHost && msg.roomCfg && !this.isHost) {
        this.roomConfig = { ...this.roomConfig, ...msg.roomCfg };
        this.cb.onRoomConfig?.(this.roomConfig);
      }
      if (changedMeta) this.cb.onPeersChanged?.(this.getPeerList());
    } else if (msg.t === 'e') {
      if (msg.from === this.myId) return;
      if (msg.eid) {
        if (this._seenEvents.has(msg.eid)) return;
        this._seenEvents.add(msg.eid);
        if (this._seenEvents.size > 400) {
          const first = this._seenEvents.values().next().value;
          this._seenEvents.delete(first);
        }
      }
      if (msg.ev === 'leave' && msg.data?.id) {
        this.peers.delete(msg.data.id);
        this.cb.onPeersChanged?.(this.getPeerList());
        return;
      }
      if (msg.ev === 'cfg' && !this.isHost) {
        this.roomConfig = { ...this.roomConfig, ...msg.data };
        this.cb.onRoomConfig?.(this.roomConfig);
        return;
      }
      this.cb.onEvent?.(msg.ev, msg.data, msg.from);
    }
  }

  _pruneStalePeers() {
    const now = Date.now();
    let removed = false;
    for (const [id, p] of this.peers.entries()) {
      if (now - (p.lastSeen || 0) > 6500) {
        this.peers.delete(id);
        removed = true;
      }
    }
    if (removed) this.cb.onPeersChanged?.(this.getPeerList());
  }

  _pollLan(info) {
    if (this._lanInFlight) return;
    this._lanInFlight = true;
    const eventsToSend = this.outEvents.splice(0, this.outEvents.length);

    fetch('/api/lan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: this.myId,
        name: info.name,
        team: info.team,
        isHost: this.isHost,
        x: +(info.x || 0).toFixed(2),
        y: +(info.y || 0).toFixed(2),
        z: +(info.z || 0).toFixed(2),
        yaw: +(info.yaw || 0).toFixed(3),
        hp: info.hp ?? 100,
        alive: !!info.alive,
        weapon: info.weapon || 'm4a1s',
        firing: !!info.firing,
        crouch: !!info.crouch,
        grounded: info.grounded !== false,
        moveMode: info.moveMode || 'idle',
        inMatch: !!info.inMatch,
        roomCfg: this.isHost ? this.roomConfig : null,
        events: eventsToSend
      })
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        if (!this.connected) {
          this.setStatus(true, '🟢 Συνδεδεμένος στο Wi-Fi LAN');
        }
        const now = Date.now();
        const activeIds = new Set();
        let metaChanged = false;
        let hostId = this.myId;

        for (const p of data.players || []) {
          if (p.id && p.id < hostId) hostId = p.id;
          if (!p.id || p.id === this.myId) continue;
          activeIds.add(p.id);
          const prev = this.peers.get(p.id);
          if (!prev || prev.name !== p.name || prev.team !== p.team || prev.inMatch !== p.inMatch) {
            metaChanged = true;
          }
          this.peers.set(p.id, { ...p, lastSeen: now });
          if (p.roomCfg && p.id === hostId && !this.isHost) {
            this.roomConfig = { ...this.roomConfig, ...p.roomCfg };
            this.cb.onRoomConfig?.(this.roomConfig);
          }
        }
        this.isHost = (hostId === this.myId);

        for (const id of this.peers.keys()) {
          if (!activeIds.has(id)) {
            this.peers.delete(id);
            metaChanged = true;
          }
        }
        if (metaChanged) this.cb.onPeersChanged?.(this.getPeerList());

        for (const evObj of data.events || []) {
          this._handleIncomingJson(JSON.stringify(evObj));
        }
      })
      .catch(() => {
        if (this.connected || this.statusText.includes('Σύνδεση')) {
          this.setStatus(false, '🔴 Δεν βρέθηκε Wi-Fi LAN Server (τρέξε PLAY.bat)');
        }
      })
      .finally(() => {
        this._lanInFlight = false;
      });
  }

  // Called every gameplay frame from main.js animate()
  tickGameplay(dt, info) {
    if (this.mode === 'solo') return;
    this._syncAcc += dt;
    const interval = this.mode === 'online' ? 0.075 : 0.085;
    if (this._syncAcc < interval) return;
    this._syncAcc = 0;

    if (this.mode === 'online') {
      if (this.connected) this._sendPresence(info);
      this._pruneStalePeers();
    } else if (this.mode === 'lan') {
      this._pollLan(info);
    }
  }

  getPeerList() {
    return Array.from(this.peers.values());
  }
}
