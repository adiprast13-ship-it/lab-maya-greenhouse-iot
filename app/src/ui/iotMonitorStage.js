import { CANONICAL_TELEMETRY_TOPIC, VALID_BROKER_URL } from '../core/iot/virtualMqttBroker.js';

function makeEl(tag, { className, text, attrs } = {}, children = []) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = String(text);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      node.setAttribute(k, String(v));
    }
  }
  for (const ch of children) {
    if (typeof ch === 'string') node.appendChild(document.createTextNode(ch));
    else if (ch) node.appendChild(ch);
  }
  return node;
}

/**
 * Safe DOM-only renderer for S12 Virtual MQTT Broker Inspector & S13 Dashboard Builder.
 * Strictly renders Dashboard widget values ONLY from `state.dashboard.lastMessage` (QA19 provenance).
 */
export function renderIoTStageOverlay(container, state) {
  container.replaceChildren();
  const isS12 = state.sceneId === 'S12';
  const isS13 = state.sceneId === 'S13';
  if (!isS12 && !isS13) return;

  // Header
  const head = makeEl('div', { className: 'iot-stage-head' }, [
    makeEl('div', {}, [
      makeEl('span', {
        className: 'eyebrow',
        text: isS12 ? 'RUANG KONTROL • VIRTUAL MQTT BROKER (STATE 2)' : 'RUANG KONTROL • DASHBOARD BUILDER (PROVENANCE BROKER)',
      }),
      makeEl('h4', {
        className: 'wiring-stage-title',
        text: isS12
          ? 'Pola Komunikasi Publish / Subscribe & Log Paket MQTT'
          : 'Dashboard Monitoring Greenhouse (Dibangun dari Broker MQTT)',
      }),
    ]),
    makeEl('span', {
      className: `meta-pill ${state.broker.connected ? 'iot-pill-ok' : 'iot-pill-err'}`,
      text: state.broker.connected
        ? `Broker: ${state.broker.brokerUrl || VALID_BROKER_URL} • TERHUBUNG`
        : 'Broker: TERPUTUS',
    }),
  ]);
  container.appendChild(head);

  // Flow diagram bar (Device -> Broker -> Subscriber/Dashboard)
  const activeSubTopic = isS12 ? state.telemetry.monitorSubTopic : state.dashboard.subscribedTopic;
  const subConnected = isS12 ? state.broker.connected && Boolean(activeSubTopic) : state.dashboard.connected;
  const topicsMatch =
    Boolean(state.telemetry.publishTopic) &&
    Boolean(activeSubTopic) &&
    state.telemetry.publishTopic === activeSubTopic;

  const pubFlowing = Boolean(state.broker.connected && state.telemetry.publishedCount > 0 && !state.clock.paused);
  const subFlowing = Boolean(pubFlowing && subConnected && topicsMatch);
  const pubPipeClass = !state.broker.connected
    ? 'mqtt-arrow is-err'
    : pubFlowing
      ? 'mqtt-arrow is-flowing'
      : 'mqtt-arrow';
  const subPipeClass = !state.broker.connected
    ? 'mqtt-arrow is-err'
    : subFlowing
      ? 'mqtt-arrow is-flowing'
      : subConnected && !topicsMatch
        ? 'mqtt-arrow is-blocked'
        : 'mqtt-arrow';

  const makeFlowPipe = (cls, label) =>
    makeEl('div', { className: cls, attrs: { 'aria-label': label } }, [
      makeEl('span', { className: 'mqtt-pipe-track' }, [makeEl('span', { className: 'mqtt-pipe-pulse' })]),
      makeEl('span', { className: 'mqtt-pipe-tag', text: label }),
    ]);

  const flowBar = makeEl('div', { className: 'mqtt-flow-bar' }, [
    makeEl('div', { className: `mqtt-node ${pubFlowing ? 'is-ok' : ''}` }, [
      makeEl('span', { className: 'slot-tag', text: 'PUBLISHER (ESP32)' }),
      makeEl('strong', { text: state.network.deviceId || 'bed-a' }),
      makeEl('small', { text: `Pub: ${state.telemetry.publishTopic || '(belum diatur)'} • ${state.network.intervalSec || 0}s` }),
    ]),
    makeFlowPipe(pubPipeClass, pubFlowing ? 'PUB ●→' : 'PUB →'),
    makeEl('div', { className: `mqtt-node ${state.broker.connected ? 'is-ok' : 'is-err'}` }, [
      makeEl('span', { className: 'slot-tag', text: 'VIRTUAL BROKER' }),
      makeEl('strong', { text: state.broker.brokerUrl || VALID_BROKER_URL }),
      makeEl('small', { text: `Terkirim: ${state.telemetry.publishedCount} paket • Seq #${state.telemetry.sequence}` }),
    ]),
    makeFlowPipe(subPipeClass, subFlowing ? 'SUB ●→' : subConnected && !topicsMatch ? 'BLOK ✕' : 'SUB →'),
    makeEl('div', { className: `mqtt-node ${subConnected && topicsMatch ? 'is-ok' : subConnected ? 'is-warn' : ''}` }, [
      makeEl('span', { className: 'slot-tag', text: isS12 ? 'SUBSCRIBER MONITOR' : 'DASHBOARD CLIENT' }),
      makeEl('strong', { text: activeSubTopic || '(belum subscribe)' }),
      makeEl('small', {
        text: isS12
          ? `Diterima: ${state.telemetry.monitorReceivedCount} pesan${activeSubTopic && !topicsMatch ? ' ⚠ Topik salah' : ''}`
          : `Diterima: ${state.dashboard.receivedCount} pesan${activeSubTopic && !topicsMatch ? ' ⚠ Topik salah' : ''}`,
      }),
    ]),
  ]);
  container.appendChild(flowBar);

  // S13 Dashboard Builder Grid (QA19: strictly reads ONLY state.dashboard.lastMessage!)
  if (isS13) {
    const dash = state.dashboard;
    const msg = dash.lastMessage;
    const grid = makeEl('div', {
      className: 'dash-widget-grid',
      attrs: { id: 's13-dashboard-canvas', 'aria-live': 'polite' },
    });

    if (dash.widgets.length === 0) {
      grid.appendChild(
        makeEl('div', { className: 'dash-empty-box', attrs: { id: 's13-dash-empty' } }, [
          makeEl('strong', { text: 'Dashboard Masih Kosong (0/4 Widget)' }),
          makeEl('p', {
            text: 'Tambahkan 4 widget (Kelembapan, Pompa, Koneksi, Waktu Kirim) dari panel kanan lalu hubungkan melalui subscribe topic broker.',
          }),
        ])
      );
    } else {
      const renderWidget = (id, title, value, sub, badge) =>
        makeEl('div', { className: 'dash-widget-card', attrs: { 'data-widget-card': id } }, [
          makeEl('span', { className: 'slot-tag', text: title }),
          makeEl('strong', { className: 'dash-widget-val', text: value, attrs: { 'data-widget-val': id } }),
          makeEl('small', { text: sub }),
          makeEl('span', { className: 'dash-provenance-tag', text: badge }),
        ]);

      if (dash.widgets.includes('moisture')) {
        grid.appendChild(
          renderWidget(
            'moisture',
            'KELEMBAPAN MEDIA (BED A)',
            msg ? `${msg.moisture_index}%` : 'Menunggu MQTT…',
            msg ? `sensor_valid: ${msg.sensor_valid ? 'true' : 'false'} • device: ${msg.device_id}` : 'Belum ada paket masuk pada topik subscribe.',
            msg ? `Broker Env #${msg.envelopeId}` : '0 Pesan'
          )
        );
      }
      if (dash.widgets.includes('pump')) {
        grid.appendChild(
          renderWidget(
            'pump',
            'STATUS POMPA (DRIVER)',
            msg ? msg.pump : 'Menunggu MQTT…',
            msg ? `Terbaca dari payload MQTT (${msg.topic})` : 'Tidak membaca simulation engine secara langsung.',
            msg ? `Seq #${msg.sequence}` : '0 Pesan'
          )
        );
      }
      if (dash.widgets.includes('connection')) {
        grid.appendChild(
          renderWidget(
            'connection',
            'KONEKSI BROKER',
            dash.connected ? 'CONNECTED' : 'DISCONNECTED',
            `Sub: ${dash.subscribedTopic || '—'}${dash.connected && dash.subscribedTopic !== CANONICAL_TELEMETRY_TOPIC ? ' ⚠ Topik tidak cocok' : ''}`,
            `Diterima: ${dash.receivedCount}`
          )
        );
      }
      if (dash.widgets.includes('timestamp')) {
        grid.appendChild(
          renderWidget(
            'timestamp',
            'WAKTU KIRIM & SEQUENCE',
            msg ? `t=${msg.publish_time_s}s • #${msg.sequence}` : 'Menunggu MQTT…',
            msg ? `sample_time_s: ${msg.sample_time_s}s • interval: ${state.network.intervalSec}s` : 'Menunggu paket interval 2 detik.',
            msg ? 'VIRTUAL_MQTT_BROKER' : 'Idle'
          )
        );
      }
    }
    container.appendChild(grid);
  }

  // MQTT Broker Message Log Panel (shows 7-field JSON payloads clearly)
  const logWrap = makeEl('div', { className: 'mqtt-log-panel' });
  logWrap.appendChild(
    makeEl('div', { className: 'mqtt-log-head' }, [
      makeEl('span', { className: 'group-title', text: 'MQTT Broker Message Log (Payload JSON 7 Field)' }),
      makeEl('span', { className: 'muted-copy', text: `Total log: ${state.broker.messages.length}` }),
    ])
  );
  const logList = makeEl('div', { className: 'mqtt-log-list', attrs: { id: 'mqtt-broker-log' } });
  const recent = state.broker.messages.slice(-4).reverse();
  if (recent.length === 0) {
    logList.appendChild(
      makeEl('div', {
        className: 'mqtt-log-empty',
        text: 'Belum ada pesan dipublish. Atur publish topic lalu jalankan waktu simulasi (+4 Detik).',
      })
    );
  } else {
    for (const m of recent) {
      const delivText =
        m.deliveredCount > 0 ? `Diterima (${m.deliveredTo.join(', ')}) ✓` : '0 Penerima (Topik tidak cocok / belum subscribe) ⚠';
      logList.appendChild(
        makeEl('div', { className: `mqtt-log-row ${m.deliveredCount > 0 ? 'is-delivered' : 'is-dropped'}` }, [
          makeEl('div', { className: 'mqtt-log-meta', text: `#${m.envelopeId} • ${m.topic} • ${delivText}` }),
          makeEl('code', { className: 'mqtt-log-json', text: JSON.stringify(m.payload).replace(/,/g, ', ') }),
        ])
      );
    }
  }
  logWrap.appendChild(logList);
  container.appendChild(logWrap);

  container.appendChild(
    makeEl('p', {
      className: 'wiring-disclaimer',
      text: 'Catatan Simulasi Edukasi: mqtt://lab-broker adalah broker virtual offline internal untuk mempelajari pola publish/subscribe MQTT — bukan server jaringan eksternal.',
    })
  );
}
