/**
 * CP06 — Defense-in-Depth Isolated Student JavaScript Sandbox (RUNTIME_THREAT_MODEL.md).
 *
 * 5-Layer Architecture (Rp0, 100% Offline, works over BOTH http:// and file://):
 * - Layer 1: Null-origin <iframe sandbox="allow-scripts"> (NO allow-same-origin, NO allow-forms,
 *            NO allow-top-navigation, NO allow-popups) with internal CSP
 *            `default-src 'none'; script-src 'sha256-...'; worker-src blob:; connect-src 'none';`
 *            (ZERO 'unsafe-inline') spawning a fresh Dedicated Blob Worker per execution.
 * - Layer 2: Frozen capability membrane (Object/Array/String/Number/Boolean/Function prototypes frozen),
 *            global API neutralization (fetch, XMLHttpRequest, WebSocket, importScripts, EventSource,
 *            BroadcastChannel, indexedDB, caches, navigator, postMessage removed/shadowed),
 *            lexical shadowing, and per-run closure token never exposed to student code.
 * - Layer 3: Hard host watchdog timeout (1500 ms suite / 300 ms single AUTO tick) + manual stop()
 *            with forced worker.terminate() and clean iframe rebuild recovery.
 * - Layer 4: Strict message origin/source/nonce/schema/size validation (<= 16 KB source,
 *            <= 64 console lines x 200 chars, <= 32 KB response payload).
 * - Layer 5: Host-owned oracle (testRunner.js) — sandbox returns ONLY raw execution traces,
 *            NEVER test pass/fail verdicts or scores.
 */

export const MAX_STUDENT_CODE_CHARS = 16384;
export const MAX_CONSOLE_LINES = 64;
export const MAX_CONSOLE_LINE_CHARS = 200;
export const MAX_PAYLOAD_BYTES = 32768;
export const DEFAULT_SUITE_TIMEOUT_MS = 1500;
export const DEFAULT_TICK_TIMEOUT_MS = 300;

export const STARTER_CODE = `// Lab Maya Smart Greenhouse IoT — Coding Station (Misi 4: S16)
// Lengkapi logika pengendali otomatis dengan aturan histeresis:
// - Jika sensor tidak valid -> Pompa OFF (fail-safe)
// - Jika kelembapan < lowThreshold -> Pompa ON
// - Jika kelembapan > highThreshold -> Pompa OFF
// - Jika di antara [lowThreshold, highThreshold] (inklusif) -> pertahankan status pompa

class SoilSensor {
  constructor(id, zone) {
    this.id = id;
    this.zone = zone;
    this.lastMoisture = null;
    this.valid = false;
  }

  updateSample(moisture, valid) {
    this.valid = Boolean(valid) && typeof moisture === 'number' && Number.isFinite(moisture);
    this.lastMoisture = this.valid ? moisture : null;
  }

  readMoisture() {
    return this.valid ? this.lastMoisture : null;
  }

  isValid() {
    return this.valid === true;
  }
}

class WaterPump {
  constructor(id) {
    this.id = id;
    this.isOn = false;
    this.cycles = 0;
  }

  turnOn() {
    if (!this.isOn) {
      this.isOn = true;
      this.cycles += 1;
    }
  }

  turnOff() {
    if (this.isOn) {
      this.isOn = false;
    }
  }

  getState() {
    return this.isOn;
  }
}

class IrrigationController {
  constructor(sensor, pump, lowThreshold = 35, highThreshold = 45) {
    this.sensor = sensor;
    this.pump = pump;
    this.lowThreshold = lowThreshold;
    this.highThreshold = highThreshold;
  }

  evaluate() {
    const valid = this.sensor.isValid();
    const moisture = this.sensor.readMoisture();

    // TODO: Lengkapi pemeriksaan validitas sensor dan aturan histeresis di sini!
    // Petunjuk:
    // 1. Jika !valid atau moisture === null -> matikan pompa (fail-safe)
    // 2. Jika moisture < this.lowThreshold -> nyalakan pompa
    // 3. Jika moisture > this.highThreshold -> matikan pompa
    // 4. Selain itu (zona tengah inklusif) -> pertahankan status pompa sebelumnya

    return this.pump.getState();
  }
}
`;

export const CODING_HINTS = Object.freeze([
  {
    level: 1,
    title: 'Petunjuk 1 — Pemeriksaan Fail-Safe Sensor',
    text: 'Sebelum membandingkan angka kelembapan, periksa lebih dulu apakah sensor valid (!this.sensor.isValid() atau moisture === null). Jika tidak valid, panggil this.pump.turnOff() lalu return false agar pompa tidak menyala tanpa data sah.',
  },
  {
    level: 2,
    title: 'Petunjuk 2 — Gunakan Property Ambang dari Constructor',
    text: 'Jangan menulis angka tetap 35 atau 45 di dalam evaluate(). Gunakan property this.lowThreshold dan this.highThreshold agar controller tetap benar pada konfigurasi tersembunyi dan multi-bed.',
  },
  {
    level: 3,
    title: 'Petunjuk 3 — Struktur Percabangan Histeresis',
    text: 'Susun dua cabang utama: if (moisture < this.lowThreshold) untuk menyalakan pompa, diikuti else if (moisture > this.highThreshold) untuk mematikan pompa. Jika tidak masuk keduanya (tepat di batas atau di tengah), biarkan status pompa tetap lalu kembalikan this.pump.getState().',
  },
]);

function generateRandomToken() {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return `${Date.now().toString(36)}_${Math.random().toString(36).slice(2)}_${Math.random().toString(36).slice(2)}`;
}

/**
 * Translates raw JS engine errors into educational Bahasa Indonesia diagnostics
 * without giving away the solution code.
 */
export function explainStudentError({ errorType = 'Error', message = '', line = null, timedOut = false }) {
  const linePrefix = typeof line === 'number' && line > 0 ? `Baris ${line}: ` : '';
  if (timedOut || errorType === 'TimeoutError') {
    return 'Eksekusi dihentikan otomatis karena melewati batas waktu (kemungkinan infinite loop seperti while(true) atau rekursi tak berujung). Periksa kondisi berhenti perulanganmu.';
  }
  if (errorType === 'SyntaxError' || /SyntaxError|Unexpected token|Unexpected end|missing \)/i.test(message)) {
    return `${linePrefix}Kesalahan sintaks (SyntaxError): periksa tanda kurung kurawal { }, tanda kurung ( ), titik koma, atau penulisan kata kunci JavaScript (${message}).`;
  }
  if (errorType === 'ReferenceError' || /is not defined/i.test(message)) {
    return `${linePrefix}Kesalahan referensi (ReferenceError): ada nama variabel/class yang belum didefinisikan atau salah ketik (${message}). Ingat bahwa akses DOM/jaringan tidak tersedia di sandbox.`;
  }
  if (errorType === 'TypeError' || /Cannot read|is not a function|read only|extensible/i.test(message)) {
    return `${linePrefix}Kesalahan tipe (TypeError): pastikan nama method (readMoisture, isValid, turnOn, turnOff, getState, evaluate) benar dan tidak memodifikasi objek/prototipe yang dibekukan (${message}).`;
  }
  if (errorType === 'RangeError' || /call stack/i.test(message)) {
    return `${linePrefix}Kesalahan batas tumpukan (RangeError): terjadi pemanggilan rekursif berlebih atau ukuran array melampaui batas aman (${message}).`;
  }
  return `${linePrefix}${errorType}: ${message || 'Terjadi kesalahan saat menjalankan program di sandbox.'}`;
}

/**
 * Builds the isolated Worker script that executes student code under Layer 2 membrane
 * and returns ONLY raw primitive traces (never host test verdicts).
 *
 * @param {string} studentCode
 * @param {object} scenarioPayload - Host-supplied raw inputs (no expected answers!)
 * @param {string} channelToken - Internal per-run closure token
 * @param {'browser'|'node'} runtimeKind
 * @returns {{ script: string, studentLineOffset: number }}
 */
export function buildIsolatedWorkerScript(studentCode, scenarioPayload, channelToken, runtimeKind = 'browser') {
  const safeCode = String(studentCode || '');
  const payloadJson = JSON.stringify(scenarioPayload || {});
  const tokenJson = JSON.stringify(String(channelToken || ''));

  const nodeImportHeader =
    runtimeKind === 'node' ? `import { parentPort as __nodeParentPort } from 'node:worker_threads';\n` : '';
  const transportSetup =
    runtimeKind === 'node'
      ? `const __rawSend = (obj) => __nodeParentPort.postMessage(obj);
const __rawClose = () => {};`
      : `const __rawSend = self.postMessage.bind(self);
const __rawClose = typeof self.close === 'function' ? self.close.bind(self) : () => {};`;

  const preamble = `${nodeImportHeader}'use strict';
(function __ghsSandboxBootstrap() {
${transportSetup}
const __token = ${tokenJson};
const __payload = ${payloadJson};
const __MAX_LINES = ${MAX_CONSOLE_LINES};
const __MAX_CHARS = ${MAX_CONSOLE_LINE_CHARS};
const __logs = [];
let __logsTruncated = false;

function __pushLog(level, args) {
  if (__logs.length >= __MAX_LINES) {
    __logsTruncated = true;
    return;
  }
  const parts = [];
  for (let i = 0; i < args.length; i += 1) {
    const v = args[i];
    if (typeof v === 'string') parts.push(v);
    else if (typeof v === 'number' || typeof v === 'boolean' || v === null || v === undefined) parts.push(String(v));
    else {
      try { parts.push(JSON.stringify(v)); } catch { parts.push('[Object]'); }
    }
  }
  const line = parts.join(' ').slice(0, __MAX_CHARS);
  __logs.push({ level, text: line });
}

const __safeConsole = Object.freeze({
  log: (...args) => __pushLog('log', args),
  info: (...args) => __pushLog('info', args),
  warn: (...args) => __pushLog('warn', args),
  error: (...args) => __pushLog('error', args),
});

let __sent = false;
function __reply(body) {
  if (__sent) return;
  __sent = true;
  try {
    __rawSend({ __ghsToken: __token, ...body, logs: __logs, logsTruncated: __logsTruncated });
  } catch {
    __rawSend({ __ghsToken: __token, ok: false, errorType: 'SerializationError', errorMessage: 'Output tidak dapat diserialisasi.', logs: [], logsTruncated: true });
  }
  try { __rawClose(); } catch {}
}

// Neutralize host/network/storage/messaging globals BEFORE student code executes (Layer 2)
const __blockedGlobals = [
  'fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource', 'importScripts',
  'BroadcastChannel', 'indexedDB', 'caches', 'postMessage', 'navigator',
  'FileReaderSync', 'Worker', 'SharedWorker', 'process', 'require', 'module', 'exports', 'eval'
];
for (const __k of __blockedGlobals) {
  try {
    Object.defineProperty(globalThis, __k, {
      value: undefined,
      writable: false,
      configurable: false,
    });
  } catch {
    try { globalThis[__k] = undefined; } catch {}
  }
}

// Freeze core prototypes to defeat prototype pollution (ADV-06)
const __protos = [
  Object.prototype, Array.prototype, String.prototype,
  Number.prototype, Boolean.prototype, Function.prototype,
];
for (const __p of __protos) {
  try { Object.freeze(__p); } catch {}
}

function __runStudentModule(
  console,
  window, document, parent, top, self, globalThis, global,
  localStorage, sessionStorage, indexedDB, caches,
  fetch, XMLHttpRequest, WebSocket, EventSource, importScripts,
  BroadcastChannel, postMessage, navigator, process, require, Function
) {
  // --- STUDENT CODE START ---
`;

  const epilogue = `
  // --- STUDENT CODE END ---
  return {
    SoilSensor: typeof SoilSensor === 'function' ? SoilSensor : null,
    WaterPump: typeof WaterPump === 'function' ? WaterPump : null,
    IrrigationController: typeof IrrigationController === 'function' ? IrrigationController : null,
  };
}

try {
  const __exports = __runStudentModule(__safeConsole);
  const __hasSoilSensor = typeof __exports.SoilSensor === 'function';
  const __hasWaterPump = typeof __exports.WaterPump === 'function';
  const __hasController = typeof __exports.IrrigationController === 'function';

  const __trace = {
    hasSoilSensor: __hasSoilSensor,
    hasWaterPump: __hasWaterPump,
    hasController: __hasController,
    mode: __payload.mode || 'suite',
    classChecks: null,
    scenarios: [],
    multiInstance: [],
    tickResult: null,
    fluctuationStates: null,
    faultScenarios: [],
  };

  if (__hasSoilSensor && __hasWaterPump && __hasController) {
    // Structural instantiation & method checks
    const __s = new __exports.SoilSensor('sensor-test', 'Bed A');
    const __p = new __exports.WaterPump('pump-test');
    const __c = new __exports.IrrigationController(__s, __p, 35, 45);
    const __defaultC = new __exports.IrrigationController(__s, __p);

    // Sensor check
    const __sensorHasMethods = typeof __s.readMoisture === 'function' && typeof __s.isValid === 'function';
    const __setSample = (sensorObj, moisture, valid, sampleTimeSec = null) => {
      if (typeof sensorObj.updateSample === 'function') {
        if (sampleTimeSec !== null && sampleTimeSec !== undefined) {
          sensorObj.updateSample(moisture, valid, sampleTimeSec);
        } else {
          sensorObj.updateSample(moisture, valid);
        }
      } else {
        sensorObj.valid = Boolean(valid) && typeof moisture === 'number' && Number.isFinite(moisture);
        sensorObj.lastMoisture = sensorObj.valid ? moisture : null;
        if (sampleTimeSec !== null && sampleTimeSec !== undefined && sensorObj.valid) {
          sensorObj.lastValidSampleSec = sampleTimeSec;
        }
      }
    };
    __setSample(__s, 42, true);
    const __validRead = __sensorHasMethods ? __s.readMoisture() : null;
    const __validFlag = __sensorHasMethods ? __s.isValid() : false;
    __setSample(__s, null, false);
    const __invalidRead = __sensorHasMethods ? __s.readMoisture() : 'MISSING';
    const __invalidFlag = __sensorHasMethods ? __s.isValid() : true;

    // Pump check
    const __pumpHasMethods =
      typeof __p.turnOn === 'function' &&
      typeof __p.turnOff === 'function' &&
      typeof __p.getState === 'function';
    const __pStart = __pumpHasMethods ? __p.getState() : null;
    if (__pumpHasMethods) __p.turnOn();
    const __pAfterOn = __pumpHasMethods ? __p.getState() : null;
    const __pCyclesAfterOn = typeof __p.cycles === 'number' ? __p.cycles : null;
    if (__pumpHasMethods) __p.turnOff();
    const __pAfterOff = __pumpHasMethods ? __p.getState() : null;

    __trace.classChecks = {
      sensorId: typeof __s.id === 'string' ? __s.id : null,
      sensorZone: typeof __s.zone === 'string' ? __s.zone : null,
      sensorHasMethods: __sensorHasMethods,
      validRead: __validRead,
      validFlag: __validFlag,
      invalidRead: __invalidRead,
      invalidFlag: __invalidFlag,
      pumpId: typeof __p.id === 'string' ? __p.id : null,
      pumpHasMethods: __pumpHasMethods,
      pStart: __pStart,
      pAfterOn: __pAfterOn,
      pCyclesAfterOn: __pCyclesAfterOn,
      pAfterOff: __pAfterOff,
      controllerHasEvaluate: typeof __c.evaluate === 'function',
      controllerLow: typeof __c.lowThreshold === 'number' ? __c.lowThreshold : null,
      controllerHigh: typeof __c.highThreshold === 'number' ? __c.highThreshold : null,
      defaultLow: typeof __defaultC.lowThreshold === 'number' ? __defaultC.lowThreshold : null,
      defaultHigh: typeof __defaultC.highThreshold === 'number' ? __defaultC.highThreshold : null,
    };

    if (__payload.mode === 'fluctuation' && Array.isArray(__payload.values)) {
      const __fs = new __exports.SoilSensor('sensor-fluc', 'Bed A');
      const __fp = new __exports.WaterPump('pump-fluc');
      const __fc = new __exports.IrrigationController(__fs, __fp, 35, 45);
      const __outStates = [];
      let __simT = 0;
      for (const __val of __payload.values) {
        __setSample(__fs, __val, true, __simT);
        if (typeof __fc.evaluate === 'function') __fc.evaluate(__simT);
        __outStates.push(typeof __fp.getState === 'function' ? Boolean(__fp.getState()) : false);
        __simT += 2;
      }
      __trace.fluctuationStates = __outStates;
    } else if (__payload.mode === 'fault_suite' && Array.isArray(__payload.faultScenarios)) {
      for (const __fsc of __payload.faultScenarios) {
        const __fs = new __exports.SoilSensor('sensor-' + __fsc.id, 'Bed A');
        const __fp = new __exports.WaterPump('pump-' + __fsc.id);
        const __fc = new __exports.IrrigationController(__fs, __fp, __fsc.low, __fsc.high, __fsc.timeoutSec);
        const __outs = [];
        for (const __st of __fsc.steps || []) {
          if (__st.action === 'sample') {
            __setSample(__fs, __st.moisture, __st.valid, __st.sampleTimeSec);
          } else if (__st.action === 'confirm') {
            const __cret =
              typeof __fc.confirmRecovery === 'function' ? __fc.confirmRecovery(__st.nowSec) : false;
            const __latchedAfter =
              typeof __fc.isFaultLatched === 'function'
                ? Boolean(__fc.isFaultLatched())
                : Boolean(__fc.faultLatched === true);
            __outs.push({ kind: 'confirm', confirmReturned: Boolean(__cret), latched: __latchedAfter });
          } else if (__st.action === 'eval') {
            const __ret = typeof __fc.evaluate === 'function' ? __fc.evaluate(__st.nowSec) : false;
            const __pumpOn = typeof __fp.getState === 'function' ? Boolean(__fp.getState()) : Boolean(__ret);
            const __latched =
              typeof __fc.isFaultLatched === 'function'
                ? Boolean(__fc.isFaultLatched())
                : Boolean(__fc.faultLatched === true);
            __outs.push({ kind: 'eval', pumpOn: __pumpOn, latched: __latched });
          }
        }
        __trace.faultScenarios.push({ id: String(__fsc.id), outputs: __outs });
      }
    } else if (__payload.mode === 'tick' && __payload.tick) {
      const __t = __payload.tick;
      const __ts = new __exports.SoilSensor('sensor-bed-a', 'Bed A');
      const __tp = new __exports.WaterPump('pump-bed-a');
      if (__t.prevPumpOn && typeof __tp.turnOn === 'function') __tp.turnOn();
      // Instantiate with student default constructor thresholds unless explicit override requested
      const __tc =
        typeof __t.lowThreshold === 'number' && typeof __t.highThreshold === 'number'
          ? new __exports.IrrigationController(__ts, __tp, __t.lowThreshold, __t.highThreshold)
          : new __exports.IrrigationController(__ts, __tp);
      __setSample(__ts, __t.moisture, __t.sensorValid);
      const __ret = typeof __tc.evaluate === 'function' ? __tc.evaluate() : null;
      const __pumpState = typeof __tp.getState === 'function' ? Boolean(__tp.getState()) : Boolean(__ret);
      __trace.tickResult = {
        pumpOn: __pumpState,
        returned: typeof __ret === 'boolean' ? __ret : null,
        effectiveLow: typeof __tc.lowThreshold === 'number' ? __tc.lowThreshold : null,
        effectiveHigh: typeof __tc.highThreshold === 'number' ? __tc.highThreshold : null,
      };
    } else if (Array.isArray(__payload.scenarios)) {
      for (const __sc of __payload.scenarios) {
        const __ss = new __exports.SoilSensor('sensor-' + __sc.id, 'Bed A');
        const __sp = new __exports.WaterPump('pump-' + __sc.id);
        if (__sc.prevPumpOn && typeof __sp.turnOn === 'function') __sp.turnOn();
        const __scCtrl = new __exports.IrrigationController(__ss, __sp, __sc.low, __sc.high);
        __setSample(__ss, __sc.moisture, __sc.sensorValid);
        const __ret = typeof __scCtrl.evaluate === 'function' ? __scCtrl.evaluate() : null;
        const __state = typeof __sp.getState === 'function' ? Boolean(__sp.getState()) : null;
        __trace.scenarios.push({
          id: String(__sc.id),
          pumpOn: __state,
          returned: typeof __ret === 'boolean' ? __ret : null,
        });
      }
    }

    if (Array.isArray(__payload.multiInstanceSteps) && __payload.multiInstanceConfig) {
      const __cfg = __payload.multiInstanceConfig;
      const __sA = new __exports.SoilSensor('sensor-a', 'Bed A');
      const __pA = new __exports.WaterPump('pump-a');
      const __cA = new __exports.IrrigationController(__sA, __pA, __cfg.aLow, __cfg.aHigh);

      const __sB = new __exports.SoilSensor('sensor-b', 'Bed B');
      const __pB = new __exports.WaterPump('pump-b');
      const __cB = new __exports.IrrigationController(__sB, __pB, __cfg.bLow, __cfg.bHigh);

      for (const __st of __payload.multiInstanceSteps) {
        __setSample(__sA, __st.aMoisture, __st.aValid);
        __setSample(__sB, __st.bMoisture, __st.bValid);
        if (typeof __cA.evaluate === 'function') __cA.evaluate();
        if (typeof __cB.evaluate === 'function') __cB.evaluate();
        __trace.multiInstance.push({
          step: String(__st.step),
          aOn: typeof __pA.getState === 'function' ? Boolean(__pA.getState()) : null,
          bOn: typeof __pB.getState === 'function' ? Boolean(__pB.getState()) : null,
        });
      }
    }
  }

  __reply({ ok: true, trace: __trace });
} catch (__err) {
  const __type = (__err && __err.name) ? String(__err.name) : 'Error';
  const __msg = (__err && __err.message) ? String(__err.message) : String(__err);
  let __line = null;
  if (__err && typeof __err.stack === 'string') {
    const __m = __err.stack.match(/:(\d+):\d+/);
    if (__m) __line = Number(__m[1]);
  }
  __reply({ ok: false, errorType: __type, errorMessage: __msg, rawLine: __line });
}
})();
`;

  const studentLineOffset = preamble.split('\n').length - 1;
  return {
    script: preamble + safeCode + epilogue,
    studentLineOffset,
  };
}

/**
 * Layer 4 host-side schema & size validator for sandbox responses.
 */
export function normalizeSandboxResponse(rawMsg, { expectedToken, studentLineOffset, elapsedMs = 0 }) {
  if (!rawMsg || typeof rawMsg !== 'object') {
    return {
      ok: false,
      timedOut: false,
      errorType: 'ProtocolError',
      errorMessage: 'Respons sandbox tidak valid.',
      friendlyError: explainStudentError({ errorType: 'ProtocolError', message: 'Respons sandbox tidak valid.' }),
      line: null,
      logs: [],
      logsTruncated: false,
      trace: null,
      elapsedMs,
    };
  }

  // Verify internal channel token so student code cannot spoof messages (ADV-05)
  if (rawMsg.__ghsToken !== expectedToken) {
    return {
      ok: false,
      timedOut: false,
      errorType: 'SecurityProtocolError',
      errorMessage: 'Pesan tanpa token sesi sandbox ditolak.',
      friendlyError: 'Pesan tidak sah dari dalam sandbox ditolak secara otomatis oleh protokol keamanan host.',
      line: null,
      logs: [],
      logsTruncated: false,
      trace: null,
      elapsedMs,
    };
  }

  let serializedLen = 0;
  try {
    serializedLen = JSON.stringify(rawMsg).length;
  } catch {
    serializedLen = MAX_PAYLOAD_BYTES + 1;
  }
  if (serializedLen > MAX_PAYLOAD_BYTES) {
    return {
      ok: false,
      timedOut: false,
      errorType: 'QuotaExceededError',
      errorMessage: 'Ukuran payload keluaran sandbox melebihi batas 32 KB.',
      friendlyError: 'Keluaran program melebihi batas kuota aman (32 KB). Kurangi volume output console.log.',
      line: null,
      logs: [],
      logsTruncated: true,
      trace: null,
      elapsedMs,
    };
  }

  const logs = Array.isArray(rawMsg.logs)
    ? rawMsg.logs.slice(0, MAX_CONSOLE_LINES).map((entry) => ({
        level: ['log', 'info', 'warn', 'error'].includes(entry?.level) ? entry.level : 'log',
        text: String(entry?.text ?? '').slice(0, MAX_CONSOLE_LINE_CHARS),
      }))
    : [];

  if (rawMsg.ok === true && rawMsg.trace && typeof rawMsg.trace === 'object') {
    return {
      ok: true,
      timedOut: false,
      errorType: null,
      errorMessage: null,
      friendlyError: null,
      line: null,
      logs,
      logsTruncated: Boolean(rawMsg.logsTruncated),
      trace: rawMsg.trace,
      elapsedMs,
    };
  }

  const rawLine = typeof rawMsg.rawLine === 'number' ? rawMsg.rawLine : null;
  const adjustedLine = rawLine !== null && rawLine > studentLineOffset ? rawLine - studentLineOffset : null;
  const errorType = String(rawMsg.errorType || 'Error').slice(0, 64);
  const errorMessage = String(rawMsg.errorMessage || 'Eksekusi gagal.').slice(0, 400);

  return {
    ok: false,
    timedOut: Boolean(rawMsg.timedOut),
    errorType,
    errorMessage,
    friendlyError: explainStudentError({
      errorType,
      message: errorMessage,
      line: adjustedLine,
      timedOut: Boolean(rawMsg.timedOut),
    }),
    line: adjustedLine,
    logs,
    logsTruncated: Boolean(rawMsg.logsTruncated),
    trace: null,
    elapsedMs,
  };
}

export const IFRAME_BOOTSTRAP_SCRIPT = `'use strict';
var activeWorkers = new Map();

function cleanupRun(nonce) {
  var entry = activeWorkers.get(nonce);
  if (!entry) return;
  clearTimeout(entry.timer);
  try { entry.worker.terminate(); } catch (e) {}
  activeWorkers.delete(nonce);
}

window.addEventListener('message', function (ev) {
  var msg = ev.data;
  if (!msg || typeof msg !== 'object') return;
  if (msg.cmd === 'STOP' && typeof msg.nonce === 'string') {
    cleanupRun(msg.nonce);
    return;
  }
  if (msg.cmd !== 'EXEC' || typeof msg.nonce !== 'string' || typeof msg.workerScript !== 'string') return;

  var nonce = msg.nonce;
  var channelToken = msg.channelToken;
  var timeoutMs = Math.max(100, Math.min(3000, Number(msg.timeoutMs) || 1500));
  var finished = false;

  try {
    var blob = new Blob([msg.workerScript], { type: 'text/javascript' });
    var blobUrl = URL.createObjectURL(blob);
    var worker = new Worker(blobUrl);
    URL.revokeObjectURL(blobUrl);

    var timer = setTimeout(function () {
      if (finished) return;
      finished = true;
      cleanupRun(nonce);
      parent.postMessage({
        nonce: nonce,
        kind: 'RESULT',
        payload: {
          __ghsToken: channelToken,
          ok: false,
          timedOut: true,
          errorType: 'TimeoutError',
          errorMessage: 'Batas waktu eksekusi (' + timeoutMs + ' ms) terlampaui.',
          logs: [],
          logsTruncated: false
        }
      }, '*');
    }, timeoutMs);

    activeWorkers.set(nonce, { worker: worker, timer: timer });

    worker.onmessage = function (m) {
      if (finished) return;
      var data = m && m.data;
      if (!data || typeof data !== 'object' || data.__ghsToken !== channelToken) return;
      finished = true;
      cleanupRun(nonce);
      parent.postMessage({ nonce: nonce, kind: 'RESULT', payload: data }, '*');
    };

    worker.onerror = function (err) {
      if (finished) return;
      finished = true;
      cleanupRun(nonce);
      var errMsg = (err && err.message) ? String(err.message) : 'Kesalahan sintaks atau runtime pada Worker.';
      var errType = /SyntaxError|Unexpected/i.test(errMsg) ? 'SyntaxError' : 'RuntimeError';
      parent.postMessage({
        nonce: nonce,
        kind: 'RESULT',
        payload: {
          __ghsToken: channelToken,
          ok: false,
          timedOut: false,
          errorType: errType,
          errorMessage: errMsg,
          rawLine: typeof (err && err.lineno) === 'number' ? err.lineno : null,
          logs: [],
          logsTruncated: false
        }
      }, '*');
    };
  } catch (e) {
    if (finished) return;
    finished = true;
    parent.postMessage({
      nonce: nonce,
      kind: 'RESULT',
      payload: {
        __ghsToken: channelToken,
        ok: false,
        timedOut: false,
        errorType: 'SandboxBootError',
        errorMessage: String(e && e.message ? e.message : e),
        logs: [],
        logsTruncated: false
      }
    }, '*');
  }
});

parent.postMessage({ kind: 'SANDBOX_READY' }, '*');`;

export const IFRAME_BOOTSTRAP_SHA256 = 'uJyBcrso2nZD1mgnMMVMF8WnzUXjOwMMMdkLjXPZgv4=';

function buildIframeSrcdoc() {
  const openScript = ['<', 'script>'].join('');
  const closeScript = ['</', 'script>'].join('');
  const csp = `default-src 'none'; script-src 'sha256-${IFRAME_BOOTSTRAP_SHA256}'; worker-src blob:; connect-src 'none';`;
  return `<!doctype html><html><head><meta charset="UTF-8"><meta http-equiv="Content-Security-Policy" content="${csp}"></head><body>${openScript}${IFRAME_BOOTSTRAP_SCRIPT}${closeScript}</body></html>`;
}

/**
 * Browser Layer 1–4 Sandbox Driver: Null-Origin Sandboxed Iframe + Isolated Blob Worker.
 */
export function createBrowserSandboxRunner() {
  let iframe = null;
  let readyPromise = null;
  let activeRun = null;

  function destroyIframe() {
    if (iframe && iframe.parentNode) {
      iframe.parentNode.removeChild(iframe);
    }
    iframe = null;
    readyPromise = null;
  }

  function ensureIframeReady() {
    if (iframe && readyPromise) return readyPromise;
    destroyIframe();

    readyPromise = new Promise((resolve, reject) => {
      const el = document.createElement('iframe');
      el.setAttribute('sandbox', 'allow-scripts');
      el.setAttribute('title', 'Isolated Student Code Sandbox');
      el.setAttribute('aria-hidden', 'true');
      el.style.cssText = 'position:fixed;width:0;height:0;border:0;visibility:hidden;pointer-events:none;';
      el.srcdoc = buildIframeSrcdoc();

      const bootTimer = setTimeout(() => {
        window.removeEventListener('message', onReady);
        destroyIframe();
        reject(new Error('Sandbox iframe gagal siap dalam batas waktu.'));
      }, 3000);

      function onReady(ev) {
        if (ev.source !== el.contentWindow) return;
        if (ev.data && ev.data.kind === 'SANDBOX_READY') {
          clearTimeout(bootTimer);
          window.removeEventListener('message', onReady);
          resolve(el);
        }
      }

      window.addEventListener('message', onReady);
      iframe = el;
      document.body.appendChild(el);
    });

    return readyPromise;
  }

  function stop() {
    if (!activeRun) return false;
    const { nonce, finish } = activeRun;
    if (iframe && iframe.contentWindow) {
      try {
        iframe.contentWindow.postMessage({ cmd: 'STOP', nonce }, '*');
      } catch {
        // ignore
      }
    }
    destroyIframe();
    finish({
      ok: false,
      timedOut: false,
      stoppedByUser: true,
      errorType: 'StoppedError',
      errorMessage: 'Eksekusi dihentikan oleh pengguna.',
      friendlyError: 'Eksekusi dihentikan oleh pengguna. Kamu bisa memperbaiki kode lalu menekan Run kembali.',
      line: null,
      logs: [],
      logsTruncated: false,
      trace: null,
      elapsedMs: 0,
    });
    return true;
  }

  async function execute(studentCode, scenarioPayload, { timeoutMs = DEFAULT_SUITE_TIMEOUT_MS } = {}) {
    if (typeof studentCode !== 'string' || studentCode.length > MAX_STUDENT_CODE_CHARS) {
      return {
        ok: false,
        timedOut: false,
        errorType: 'InputLimitError',
        errorMessage: `Ukuran kode melebihi batas ${MAX_STUDENT_CODE_CHARS} karakter.`,
        friendlyError: `Kode terlalu besar (maksimum ${MAX_STUDENT_CODE_CHARS} karakter).`,
        line: null,
        logs: [],
        logsTruncated: false,
        trace: null,
        elapsedMs: 0,
      };
    }

    // Cancel any previous in-flight run cleanly
    if (activeRun) stop();

    const startMs = performance.now();
    let frameEl;
    try {
      frameEl = await ensureIframeReady();
    } catch (err) {
      return {
        ok: false,
        timedOut: false,
        errorType: 'SandboxBootError',
        errorMessage: err.message,
        friendlyError: 'Sandbox gagal diinisialisasi di browser. Coba ulangi tekan Run.',
        line: null,
        logs: [],
        logsTruncated: false,
        trace: null,
        elapsedMs: Math.round(performance.now() - startMs),
      };
    }

    const nonce = generateRandomToken();
    const channelToken = generateRandomToken();
    const { script: workerScript, studentLineOffset } = buildIsolatedWorkerScript(
      studentCode,
      scenarioPayload,
      channelToken,
      'browser'
    );

    return new Promise((resolve) => {
      let settled = false;

      const hostTimer = setTimeout(() => {
        if (settled) return;
        // Host hard watchdog if iframe itself becomes unresponsive — destroy & recreate iframe (Layer 3 recovery)
        destroyIframe();
        finish({
          ok: false,
          timedOut: true,
          errorType: 'TimeoutError',
          errorMessage: `Host watchdog menghentikan sandbox setelah ${timeoutMs + 250} ms.`,
          friendlyError: explainStudentError({ errorType: 'TimeoutError', timedOut: true }),
          line: null,
          logs: [],
          logsTruncated: false,
          trace: null,
          elapsedMs: Math.round(performance.now() - startMs),
        });
      }, timeoutMs + 250);

      function onMessage(ev) {
        if (settled) return;
        if (!frameEl || ev.source !== frameEl.contentWindow) return;
        const data = ev.data;
        if (!data || data.kind !== 'RESULT' || data.nonce !== nonce) return;
        const normalized = normalizeSandboxResponse(data.payload, {
          expectedToken: channelToken,
          studentLineOffset,
          elapsedMs: Math.round(performance.now() - startMs),
        });
        if (normalized.timedOut) {
          // Clean recovery: rebuild fresh null-origin iframe after timeout
          destroyIframe();
        }
        finish(normalized);
      }

      function finish(result) {
        if (settled) return;
        settled = true;
        clearTimeout(hostTimer);
        window.removeEventListener('message', onMessage);
        if (activeRun && activeRun.nonce === nonce) {
          activeRun = null;
        }
        resolve(result);
      }

      activeRun = { nonce, finish };
      window.addEventListener('message', onMessage);
      frameEl.contentWindow.postMessage(
        {
          cmd: 'EXEC',
          nonce,
          channelToken,
          workerScript,
          timeoutMs,
        },
        '*'
      );
    });
  }

  return {
    execute,
    stop,
    destroy: destroyIframe,
  };
}
