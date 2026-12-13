/**
 * Node.js worker_threads adapter for unit testing CP06 sandbox & T01-T10.
 * Lives strictly under `app/tests/helpers/` (never imported by `app/src/` or browser bundles).
 * Executes the EXACT same `buildIsolatedWorkerScript` and `normalizeSandboxResponse`
 * used by the browser null-origin iframe+Worker driver.
 */
import crypto from 'node:crypto';
import { Worker } from 'node:worker_threads';
import {
  DEFAULT_SUITE_TIMEOUT_MS,
  MAX_STUDENT_CODE_CHARS,
  buildIsolatedWorkerScript,
  explainStudentError,
  normalizeSandboxResponse,
} from '../../src/core/coding/studentSandbox.js';

export const REFERENCE_SOLUTION_FOR_TESTS_ONLY = `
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
    if (!valid || moisture === null || !Number.isFinite(moisture)) {
      this.pump.turnOff();
      return false;
    }
    if (moisture < this.lowThreshold) {
      this.pump.turnOn();
    } else if (moisture > this.highThreshold) {
      this.pump.turnOff();
    }
    return this.pump.getState();
  }
}
`;

export function createNodeSandboxRunner() {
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

    const startMs = Date.now();
    const channelToken = crypto.randomBytes(16).toString('hex');
    const { script, studentLineOffset } = buildIsolatedWorkerScript(
      studentCode,
      scenarioPayload,
      channelToken,
      'node'
    );

    return new Promise((resolve) => {
      let settled = false;
      const worker = new Worker(script, { eval: true });

      const finish = (result) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        worker.terminate().catch(() => {});
        resolve(result);
      };

      const timer = setTimeout(() => {
        finish({
          ok: false,
          timedOut: true,
          errorType: 'TimeoutError',
          errorMessage: `Batas waktu eksekusi (${timeoutMs} ms) terlampaui.`,
          friendlyError: explainStudentError({ errorType: 'TimeoutError', timedOut: true }),
          line: null,
          logs: [],
          logsTruncated: false,
          trace: null,
          elapsedMs: Date.now() - startMs,
        });
      }, timeoutMs);

      worker.on('message', (msg) => {
        if (!msg || typeof msg !== 'object' || msg.__ghsToken !== channelToken) return;
        finish(
          normalizeSandboxResponse(msg, {
            expectedToken: channelToken,
            studentLineOffset,
            elapsedMs: Date.now() - startMs,
          })
        );
      });

      worker.on('error', (err) => {
        const msg = err && err.message ? String(err.message) : String(err);
        const type = err && err.name ? String(err.name) : (/SyntaxError|Unexpected/i.test(msg) ? 'SyntaxError' : 'Error');
        finish({
          ok: false,
          timedOut: false,
          errorType: type,
          errorMessage: msg,
          friendlyError: explainStudentError({ errorType: type, message: msg }),
          line: null,
          logs: [],
          logsTruncated: false,
          trace: null,
          elapsedMs: Date.now() - startMs,
        });
      });

      worker.on('exit', (code) => {
        if (!settled) {
          finish({
            ok: false,
            timedOut: false,
            errorType: 'WorkerExitError',
            errorMessage: `Worker keluar tak terduga (kode ${code}).`,
            friendlyError: explainStudentError({ errorType: 'WorkerExitError', message: `kode ${code}` }),
            line: null,
            logs: [],
            logsTruncated: false,
            trace: null,
            elapsedMs: Date.now() - startMs,
          });
        }
      });
    });
  }

  return {
    execute,
    stop: () => false,
    destroy: () => {},
  };
}
