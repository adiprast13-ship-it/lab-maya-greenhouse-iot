/**
 * CP05 Dashboard Builder Model (Blueprint v1.0 Bab IV Misi 3, S13, QA19).
 *
 * STRICT PROVENANCE INVARIANT (Blueprint line 450 & QA19):
 * - The Dashboard NEVER reads moisture, pump state, or timestamps directly from the simulation engine!
 * - ALL displayed telemetry values MUST originate exclusively from MQTT envelopes delivered
 *   by the internal Virtual MQTT Broker to the dashboard's active subscription.
 * - Starts strictly empty (0 widgets, inactive) until configured by the student.
 */

export const DASHBOARD_WIDGET_CATALOG = Object.freeze([
  {
    id: 'moisture',
    label: 'Widget Kelembapan Media',
    description: 'Menampilkan moisture_index (%) dari payload MQTT broker.',
  },
  {
    id: 'pump',
    label: 'Widget Status Pompa',
    description: 'Menampilkan status pompa (ON/OFF) dari payload MQTT broker.',
  },
  {
    id: 'connection',
    label: 'Widget Status Koneksi',
    description: 'Menampilkan status koneksi klien dashboard terhadap broker virtual & topik aktif.',
  },
  {
    id: 'timestamp',
    label: 'Widget Waktu Pengiriman & Sequence',
    description: 'Menampilkan sample_time_s, publish_time_s, dan sequence pesan terakhir.',
  },
]);

export const REQUIRED_WIDGET_IDS = Object.freeze(DASHBOARD_WIDGET_CATALOG.map((w) => w.id));

export function createInitialDashboardState() {
  return {
    active: false,
    connected: false,
    brokerUrl: '',
    subscribedTopic: '',
    widgets: [], // Starts strictly empty (QA04 / CP05 Exit Gate)
    receivedCount: 0,
    lastEnvelopeId: null,
    lastReceivedTopic: null,
    lastReceivedAtSec: null,
    lastMessage: null, // Purely populated via broker subscribe callback!
    observedPumpStates: [], // Tracks distinct broker-delivered pump states (e.g., ['OFF', 'ON'])
    observedMoistureValues: [], // Tracks distinct broker-delivered moisture values
  };
}

/**
 * Pure reducer applying an incoming broker-delivered MQTT envelope to dashboard state.
 * Guarantees 100% broker provenance (QA19).
 */
export function applyBrokerEnvelopeToDashboard(dashState, envelope) {
  if (!dashState || !dashState.connected || !envelope || !envelope.payload) return false;
  const p = envelope.payload;
  dashState.receivedCount += 1;
  dashState.lastEnvelopeId = envelope.envelopeId;
  dashState.lastReceivedTopic = envelope.topic;
  dashState.lastReceivedAtSec = envelope.publishTimeSec;
  dashState.lastMessage = {
    device_id: p.device_id,
    moisture_index: p.moisture_index,
    pump: p.pump,
    sensor_valid: p.sensor_valid,
    sample_time_s: p.sample_time_s,
    publish_time_s: p.publish_time_s,
    sequence: p.sequence,
    provenance: 'VIRTUAL_MQTT_BROKER',
    envelopeId: envelope.envelopeId,
    topic: envelope.topic,
  };
  if (typeof p.pump === 'string' && !dashState.observedPumpStates.includes(p.pump)) {
    dashState.observedPumpStates.push(p.pump);
  }
  if (Number.isFinite(p.moisture_index) && !dashState.observedMoistureValues.includes(p.moisture_index)) {
    dashState.observedMoistureValues.push(p.moisture_index);
    if (dashState.observedMoistureValues.length > 20) {
      dashState.observedMoistureValues.shift();
    }
  }
  return true;
}

export function validateDashboardCompleteness(dashState) {
  const issues = [];
  if (!dashState || typeof dashState !== 'object') {
    return { valid: false, issues: ['State dashboard tidak valid.'] };
  }
  const missingWidgets = REQUIRED_WIDGET_IDS.filter((id) => !dashState.widgets.includes(id));
  if (missingWidgets.length > 0) {
    const labels = missingWidgets
      .map((id) => DASHBOARD_WIDGET_CATALOG.find((w) => w.id === id)?.label || id)
      .join(', ');
    issues.push(`Widget wajib belum ditambahkan: ${labels}.`);
  }
  if (!dashState.connected) {
    issues.push('Dashboard belum dihubungkan ke broker virtual mqtt://lab-broker.');
  }
  if (!dashState.subscribedTopic) {
    issues.push('Topik subscribe dashboard belum diatur.');
  }
  if (dashState.receivedCount < 2 || !dashState.lastMessage) {
    issues.push(
      'Dashboard belum menerima pesan telemetry dari broker (periksa kesesuaian subscribe topic dengan publish topic, lalu majukan waktu simulasi).'
    );
  }
  return {
    valid: issues.length === 0,
    missingWidgets,
    issues,
  };
}
