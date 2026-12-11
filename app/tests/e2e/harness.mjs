import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawn } from 'node:child_process';
import { chromium } from 'playwright';

const COMMON_BROWSER_PATHS = [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
];

export function getGitSha() {
  try {
    return execFileSync('git', ['rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim();
  } catch {
    return 'unknown';
  }
}

export function resolveEvidenceDir(defaultRel = '../evidence/checkpoints/CP03-R1') {
  const dir = process.env.EVIDENCE_DIR ? path.resolve(process.env.EVIDENCE_DIR) : path.resolve(defaultRel);
  const screenshotsDir = path.join(dir, 'screenshots');
  fs.mkdirSync(screenshotsDir, { recursive: true });
  return { evidenceDir: dir, screenshotsDir };
}

export function assertPortFree(port, host = '127.0.0.1') {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        reject(new Error(`Strict port check failed: ${host}:${port} is already in use. Set TEST_PORT=<free-port>.`));
      } else {
        reject(new Error(`Cannot bind ${host}:${port}: ${err.message}`));
      }
    });
    srv.listen(Number(port), host, () => {
      srv.close(() => resolve());
    });
  });
}

export async function startStrictPreviewServer(port = process.env.TEST_PORT || '4174') {
  const portNum = Number(port);
  if (!Number.isInteger(portNum) || portNum < 1024 || portNum > 65535) {
    throw new Error(`Invalid TEST_PORT: ${port}`);
  }
  await assertPortFree(portNum, '127.0.0.1');

  return new Promise((resolve, reject) => {
    const proc = spawn(
      'npx',
      ['--no-install', 'vite', 'preview', '--strictPort', '--host', '127.0.0.1', '--port', String(portNum)],
      { stdio: ['ignore', 'pipe', 'pipe'] }
    );
    let output = '';
    let settled = false;

    const finishReject = (msg) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try {
        proc.kill('SIGKILL');
      } catch {}
      reject(new Error(msg));
    };

    const timer = setTimeout(() => {
      finishReject(`Timeout starting vite preview on 127.0.0.1:${portNum}. Output:\n${output}`);
    }, 12000);

    proc.on('error', (err) => {
      finishReject(`Failed to spawn vite preview: ${err.message}`);
    });
    proc.on('exit', (code, signal) => {
      if (!settled) {
        finishReject(`vite preview exited prematurely (code=${code}, signal=${signal}). Output:\n${output}`);
      }
    });

    const onChunk = (chunk) => {
      output += chunk.toString();
      if (!settled && output.includes(`127.0.0.1:${portNum}`)) {
        settled = true;
        clearTimeout(timer);
        resolve({
          proc,
          port: String(portNum),
          url: `http://127.0.0.1:${portNum}/`,
          stop: () =>
            new Promise((done) => {
              if (proc.exitCode !== null || proc.killed) {
                done();
                return;
              }
              const killTimer = setTimeout(() => {
                try {
                  proc.kill('SIGKILL');
                } catch {}
                done();
              }, 2000);
              proc.once('exit', () => {
                clearTimeout(killTimer);
                done();
              });
              proc.kill('SIGTERM');
            }),
        });
      }
    };
    proc.stdout.on('data', onChunk);
    proc.stderr.on('data', onChunk);
  });
}

/**
 * Portable Chromium launcher (GHS-SUP-002):
 * 1. CHROME_EXECUTABLE env var if explicitly supplied
 * 2. Playwright bundled Chromium default if installed
 * 3. Playwright system Chrome channel ('chrome')
 * 4. Standard OS Chrome/Chromium fallback paths
 */
export async function launchPortableChromium() {
  const baseArgs = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'];
  const envExec = process.env.CHROME_EXECUTABLE?.trim();

  if (envExec) {
    if (!fs.existsSync(envExec)) {
      throw new Error(`CHROME_EXECUTABLE does not exist: ${envExec}`);
    }
    const browser = await chromium.launch({ executablePath: envExec, headless: true, args: baseArgs });
    return { browser, browserSource: `CHROME_EXECUTABLE (${envExec})` };
  }

  const bundledPath = chromium.executablePath();
  if (bundledPath && fs.existsSync(bundledPath)) {
    const browser = await chromium.launch({ headless: true, args: baseArgs });
    return { browser, browserSource: 'playwright-chromium-default' };
  }

  try {
    const browser = await chromium.launch({ channel: 'chrome', headless: true, args: baseArgs });
    return { browser, browserSource: 'playwright-channel:chrome' };
  } catch {
    // Fallback probe for headless Linux/macOS environments where channel detection is unavailable
    for (const candidate of COMMON_BROWSER_PATHS) {
      if (fs.existsSync(candidate)) {
        const browser = await chromium.launch({ executablePath: candidate, headless: true, args: baseArgs });
        return { browser, browserSource: `system-fallback (${candidate})` };
      }
    }
    throw new Error(
      'No Chromium/Chrome executable found. Run `npx playwright install chromium` or set CHROME_EXECUTABLE=/path/to/chromium.'
    );
  }
}

/**
 * Safe lifecycle wrapper guaranteeing preview server teardown even if browser launch fails.
 */
export async function withPreviewAndBrowser(fn, { port = process.env.TEST_PORT || '4174' } = {}) {
  const server = await startStrictPreviewServer(port);
  let browser = null;
  try {
    const launched = await launchPortableChromium();
    browser = launched.browser;
    const envInfo = {
      os: `${os.platform()} ${os.release()} (${os.arch()})`,
      node: process.version,
      browserVersion: browser.version(),
      browserSource: launched.browserSource,
      gitSha: getGitSha(),
      port: server.port,
      timestampISO: new Date().toISOString(),
    };
    return await fn({ server, browser, envInfo });
  } finally {
    if (browser) {
      await browser.close().catch(() => {});
    }
    await server.stop();
  }
}
