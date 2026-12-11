/**
 * CP05 Virtual Network & Internal MQTT Broker Engine (Blueprint v1.0 Bab IV Misi 3 & Bab VI §6.6).
 *
 * Educational Boundary Notice:
 * - This is an internal offline simulation of the MQTT publish/subscribe communication pattern.
 * - `mqtt://lab-broker` is an internal virtual identifier — ZERO external network requests are ever made.
 * - Supports: connect, disconnect, reconnect, publish, subscribe, unsubscribe, topic matching,
 *   message delivery, timestamp, sequence, and bounded message log.
 */

export const VALID_VIRTUAL_NETWORK = 'Greenhouse-Lab';
export const VALID_BROKER_URL = 'mqtt://lab-broker';
export const CANONICAL_DEVICE_ID = 'bed-a';
export const CANONICAL_TELEMETRY_TOPIC = 'greenhouse/bed-a/telemetry';
export const REQUIRED_TELEMETRY_INTERVAL_SEC = 2;
export const WRONG_TOPIC_EXAMPLE = 'greenhouse/bed-b/telemetry';

export const VIRTUAL_NETWORK_OPTIONS = Object.freeze([
  {
    id: 'Greenhouse-Lab',
    label: 'Greenhouse-Lab (LAN Lokal Lab IoT)',
    reachableBroker: true,
    description: 'Jaringan lokal virtual yang terhubung ke broker mqtt://lab-broker.',
  },
  {
    id: 'Guest-School',
    label: 'Guest-School (VLAN Tamu Terisolasi)',
    reachableBroker: false,
    description: 'Jaringan tamu terisolasi; tidak dapat menjangkau broker lokal greenhouse.',
  },
  {
    id: 'Offline-Local',
    label: 'Offline-Local (Tanpa Jalur Jaringan)',
    reachableBroker: false,
    description: 'Mode tanpa koneksi jaringan; perangkat gagal terhubung ke broker.',
  },
]);

export function validateDeviceNetworkConfig({ deviceId, network, brokerUrl, intervalSec }) {
  const issues = [];
  const faultCodes = [];
  const dev = String(deviceId || '').trim();
  const net = String(network || '').trim();
  const broker = String(brokerUrl || '').trim();
  const interval = Number(intervalSec);

  if (dev !== CANONICAL_DEVICE_ID) {
    faultCodes.push('INVALID_DEVICE_ID');
    issues.push(`Device ID tidak sesuai (gunakan "${CANONICAL_DEVICE_ID}" untuk perangkat Bed A).`);
  }
  const netObj = VIRTUAL_NETWORK_OPTIONS.find((n) => n.id === net);
  if (!netObj) {
    faultCodes.push('UNKNOWN_NETWORK');
    issues.push(`Jaringan virtual "${net || '(kosong)'}" tidak ditemukan. Pilih "${VALID_VIRTUAL_NETWORK}".`);
  } else if (!netObj.reachableBroker) {
    faultCodes.push('WRONG_NETWORK');
    issues.push(`Jaringan "${netObj.id}" tidak dapat menjangkau broker lokal. Pilih "${VALID_VIRTUAL_NETWORK}".`);
  }
  if (broker !== VALID_BROKER_URL) {
    faultCodes.push('WRONG_BROKER');
    issues.push(`Alamat broker salah ("${broker || '(kosong)'}"). Gunakan identifier virtual "${VALID_BROKER_URL}".`);
  }
  if (!Number.isInteger(interval) || interval !== REQUIRED_TELEMETRY_INTERVAL_SEC) {
    faultCodes.push('INVALID_INTERVAL');
    issues.push(`Interval telemetry harus ${REQUIRED_TELEMETRY_INTERVAL_SEC} detik simulasi (saat ini: ${intervalSec}).`);
  }

  return {
    valid: issues.length === 0,
    faultCodes,
    issues,
    normalized: {
      deviceId: dev,
      network: net,
      brokerUrl: broker,
      intervalSec: Number.isFinite(interval) ? interval : 0,
    },
  };
}

/**
 * Standard MQTT topic filter matching supporting exact match, single-level `+`, and multi-level `#`.
 */
export function mqttTopicMatches(pubTopic, subFilter) {
  const pub = String(pubTopic || '').trim();
  const sub = String(subFilter || '').trim();
  if (!pub || !sub) return false;
  if (pub === sub) return true;

  const pubLevels = pub.split('/');
  const subLevels = sub.split('/');
  for (let i = 0; i < subLevels.length; i++) {
    const sf = subLevels[i];
    if (sf === '#') return true;
    if (i >= pubLevels.length) return false;
    if (sf !== '+' && sf !== pubLevels[i]) return false;
  }
  return pubLevels.length === subLevels.length;
}

export function isValidMqttTopicName(topic) {
  const t = String(topic || '').trim();
  if (!t || t.length > 120) return false;
  if (/\s/.test(t) || t.includes('#') || t.includes('+')) return false;
  return /^[a-zA-Z0-9/_-]+$/.test(t);
}

/**
 * Internal offline virtual MQTT broker implementing Blueprint §6.6.
 */
export function createVirtualMqttBroker({ maxLogEntries = 80 } = {}) {
  let envelopeCounter = 0;
  const clients = new Map(); // clientId -> { clientId, network, brokerUrl, connected, subscriptions: Map<topic, Set<fn>> }
  const messageLog = [];

  function connect(clientId, { network = VALID_VIRTUAL_NETWORK, brokerUrl = VALID_BROKER_URL } = {}) {
    const id = String(clientId || '').trim();
    if (!id) return { ok: false, reason: 'INVALID_CLIENT_ID', message: 'Client ID tidak valid.' };

    const netObj = VIRTUAL_NETWORK_OPTIONS.find((n) => n.id === network);
    if (!netObj || !netObj.reachableBroker) {
      const existing = clients.get(id);
      if (existing) existing.connected = false;
      return {
        ok: false,
        reason: 'WRONG_NETWORK',
        message: `Gagal terhubung lewat jaringan "${network || '-'}". Gunakan jaringan "${VALID_VIRTUAL_NETWORK}".`,
      };
    }
    if (String(brokerUrl || '').trim() !== VALID_BROKER_URL) {
      const existing = clients.get(id);
      if (existing) existing.connected = false;
      return {
        ok: false,
        reason: 'WRONG_BROKER',
        message: `Broker "${brokerUrl || '-'}" tidak merespons. Gunakan "${VALID_BROKER_URL}".`,
      };
    }

    const existing = clients.get(id);
    if (existing) {
      existing.network = network;
      existing.brokerUrl = brokerUrl;
      existing.connected = true;
    } else {
      clients.set(id, {
        clientId: id,
        network,
        brokerUrl,
        connected: true,
        subscriptions: new Map(),
      });
    }
    return { ok: true, clientId: id, brokerUrl };
  }

  function disconnect(clientId) {
    const c = clients.get(clientId);
    if (!c) return false;
    c.connected = false;
    return true;
  }

  function reconnect(clientId) {
    const c = clients.get(clientId);
    if (!c) return { ok: false, reason: 'UNKNOWN_CLIENT', message: 'Klien belum pernah dikonfigurasi.' };
    return connect(clientId, { network: c.network, brokerUrl: c.brokerUrl });
  }

  function subscribe(clientId, topic, handler = null) {
    const c = clients.get(clientId);
    const cleanTopic = String(topic || '').trim();
    if (!c || !c.connected) {
      return { ok: false, reason: 'CLIENT_DISCONNECTED', message: 'Klien belum terhubung ke broker virtual.' };
    }
    if (!cleanTopic || /\s/.test(cleanTopic)) {
      return { ok: false, reason: 'INVALID_TOPIC', message: 'Topik subscribe tidak boleh kosong atau mengandung spasi.' };
    }
    if (!c.subscriptions.has(cleanTopic)) {
      c.subscriptions.set(cleanTopic, new Set());
    }
    if (typeof handler === 'function') {
      c.subscriptions.get(cleanTopic).add(handler);
    }
    return { ok: true, topic: cleanTopic };
  }

  function unsubscribe(clientId, topic) {
    const c = clients.get(clientId);
    if (!c) return false;
    if (topic === undefined) {
      c.subscriptions.clear();
      return true;
    }
    return c.subscriptions.delete(String(topic).trim());
  }

  function publish(clientId, topic, payload, publishTimeSec = 0) {
    const pubClient = clients.get(clientId);
    const cleanTopic = String(topic || '').trim();
    if (!pubClient || !pubClient.connected) {
      return {
        ok: false,
        reason: 'PUBLISHER_DISCONNECTED',
        message: 'Perangkat belum terhubung ke broker virtual.',
        deliveredTo: [],
      };
    }
    if (!isValidMqttTopicName(cleanTopic)) {
      return {
        ok: false,
        reason: 'INVALID_PUBLISH_TOPIC',
        message: 'Topik publish tidak valid (hindari spasi atau wildcard #/+).',
        deliveredTo: [],
      };
    }

    envelopeCounter += 1;
    // Deep-clone payload so subscribers NEVER share mutable references with simulation internals!
    const frozenPayload = JSON.parse(JSON.stringify(payload));
    const envelope = {
      envelopeId: envelopeCounter,
      brokerUrl: pubClient.brokerUrl,
      publisherId: clientId,
      topic: cleanTopic,
      publishTimeSec: Number.isFinite(publishTimeSec) ? publishTimeSec : 0,
      payload: frozenPayload,
    };

    const deliveredTo = [];
    for (const [subClientId, subClient] of clients.entries()) {
      if (!subClient.connected) continue;
      for (const [subFilter, handlers] of subClient.subscriptions.entries()) {
        if (mqttTopicMatches(cleanTopic, subFilter)) {
          deliveredTo.push(subClientId);
          for (const fn of handlers) {
            fn(JSON.parse(JSON.stringify(envelope)));
          }
          break; // Deliver once per matching client
        }
      }
    }

    const logEntry = {
      envelopeId: envelope.envelopeId,
      topic: envelope.topic,
      publisherId: envelope.publisherId,
      publishTimeSec: envelope.publishTimeSec,
      deliveredTo: [...deliveredTo],
      deliveredCount: deliveredTo.length,
      payload: frozenPayload,
    };
    messageLog.push(logEntry);
    if (messageLog.length > maxLogEntries) {
      messageLog.shift();
    }

    return { ok: true, envelope, deliveredTo, deliveredCount: deliveredTo.length };
  }

  function getClientState(clientId) {
    const c = clients.get(clientId);
    if (!c) return { exists: false, connected: false, network: '', brokerUrl: '', subscriptions: [] };
    return {
      exists: true,
      connected: c.connected,
      network: c.network,
      brokerUrl: c.brokerUrl,
      subscriptions: Array.from(c.subscriptions.keys()),
    };
  }

  function getMessageLog() {
    return messageLog.map((m) => JSON.parse(JSON.stringify(m)));
  }

  function reset() {
    envelopeCounter = 0;
    clients.clear();
    messageLog.length = 0;
  }

  function hydrateLog(entries = [], lastEnvelopeId = 0) {
    messageLog.length = 0;
    for (const e of entries.slice(-maxLogEntries)) {
      messageLog.push(JSON.parse(JSON.stringify(e)));
    }
    envelopeCounter = Math.max(
      Number.isInteger(lastEnvelopeId) ? lastEnvelopeId : 0,
      messageLog.reduce((mx, m) => Math.max(mx, m.envelopeId || 0), 0)
    );
  }

  return {
    connect,
    disconnect,
    reconnect,
    subscribe,
    unsubscribe,
    publish,
    getClientState,
    getMessageLog,
    getEnvelopeCount: () => envelopeCounter,
    reset,
    hydrateLog,
  };
}
