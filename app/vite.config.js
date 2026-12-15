import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import { IFRAME_BOOTSTRAP_SHA256 } from './src/core/coding/studentSandbox.js';

/**
 * Produces a 100% self-contained offline `dist/index.html` that opens directly via `file://`
 * in Safari (WebKit), Chrome, Edge, and Firefox — AND via `http://127.0.0.1` / LAN intranet:
 * - Inlines CSS into `<style>` and classic IIFE JS into `<script>` (zero external `file://` module/CORS blocks).
 * - Embeds Option D WebP masters + UI click/warp SFX as base64 `data:` URIs (zero broken images in Safari `file://`).
 * - Computes exact SHA-256 CSP hash for the inline script (`script-src 'self' 'sha256-...'`, NO `'unsafe-inline'` scripts!).
 */
function offlineSingleFilePlugin() {
  const baseInlineAssets = [
    { ref: './assets/bg_greenhouse_exterior_v002.webp', mime: 'image/webp' },
    { ref: './assets/bg_greenhouse_master_v002.webp', mime: 'image/webp' },
    { ref: './assets/bg_bed_a_closeup_v002.webp', mime: 'image/webp' },
    { ref: './assets/click_kenney_cc0.wav', mime: 'audio/wav' },
    { ref: './assets/warp_accent_artisticdude_cc0.wav', mime: 'audio/wav' },
  ];

  return {
    name: 'offline-single-file-csp',
    apply: 'build',
    closeBundle() {
      const distDir = path.resolve(process.cwd(), 'dist');
      const indexPath = path.join(distDir, 'index.html');
      if (!fs.existsSync(indexPath)) return;

      // Dynamically include all studio item, supervisor character, & station backdrop WebP assets
      // plus any Owner-recorded mastered CP10 voice-over MP3 files so lone HTML stays 100% offline!
      const inlineAssets = [...baseInlineAssets];
      for (const subdir of ['items', 'characters', 'backdrops']) {
        const subPath = path.join(distDir, 'assets', subdir);
        if (fs.existsSync(subPath)) {
          for (const fname of fs.readdirSync(subPath).sort()) {
            if (fname.endsWith('.webp')) {
              inlineAssets.push({ ref: `./assets/${subdir}/${fname}`, mime: 'image/webp' });
            }
          }
        }
      }
      const dubbingDir = path.join(distDir, 'assets', 'audio', 'dubbing');
      if (fs.existsSync(dubbingDir)) {
        for (const fname of fs.readdirSync(dubbingDir).sort()) {
          if (fname.endsWith('.mp3')) {
            inlineAssets.push({ ref: `./assets/audio/dubbing/${fname}`, mime: 'audio/mpeg' });
          }
        }
      }

      let html = fs.readFileSync(indexPath, 'utf8');

      // 1. Inline compiled stylesheet
      const cssMatch = html.match(/<link\s+rel="stylesheet"[^>]*href="(\.\/assets\/[^"]+\.css)"[^>]*>/i);
      if (cssMatch) {
        const cssFile = path.join(distDir, cssMatch[1].replace(/^\.\//, ''));
        if (fs.existsSync(cssFile)) {
          const safeCss = fs.readFileSync(cssFile, 'utf8').replace(/<\/style/gi, '<\\/style');
          html = html.replace(cssMatch[0], () => `<style>${safeCss}</style>`);
        }
      }

      // 2. Remove any modulepreload links
      html = html.replace(/\s*<link\s+rel="modulepreload"[^>]*>\s*/gi, '\n');

      // 3. Inline compiled classic IIFE bundle + embed WebP & UI SFX data URIs
      const scriptMatch = html.match(/<script[^>]*src="(\.\/assets\/[^"]+\.js)"[^>]*><\/script>/i);
      if (scriptMatch) {
        const jsFile = path.join(distDir, scriptMatch[1].replace(/^\.\//, ''));
        if (fs.existsSync(jsFile)) {
          let jsCode = fs.readFileSync(jsFile, 'utf8');
          for (const asset of inlineAssets) {
            const assetPath = path.join(distDir, asset.ref.replace(/^\.\//, ''));
            if (fs.existsSync(assetPath)) {
              const dataUri = `data:${asset.mime};base64,${fs.readFileSync(assetPath).toString('base64')}`;
              html = html.split(asset.ref).join(dataUri);
              jsCode = jsCode.split(asset.ref).join(dataUri);
            }
          }
          const safeJs = jsCode.replace(/<\/script/gi, '<\\/script');
          const sha256 = crypto.createHash('sha256').update(safeJs, 'utf8').digest('base64');

          // Remove external script tag from <head> and place inline <script> before </body>
          html = html.replace(scriptMatch[0], '');
          html = html.replace('</body>', () => `<script>${safeJs}</script>\n  </body>`);

          // Keep strict CSP (NO 'unsafe-inline' for host OR iframe scripts!) using exact SHA-256 hashes:
          // - sha256: exact host IIFE bundle hash
          // - IFRAME_BOOTSTRAP_SHA256: exact isolated sandbox="allow-scripts" iframe bootstrap hash
          // - worker-src 'self' blob:: allows ONLY the sandboxed iframe's isolated Blob Worker
          const strictOfflineCsp =
            `default-src 'self' file:; script-src 'self' 'sha256-${sha256}' 'sha256-${IFRAME_BOOTSTRAP_SHA256}'; worker-src 'self' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' file: data: blob:; media-src 'self' file: data: blob:; frame-src 'self' blob: data:; child-src 'self' blob:; connect-src 'self' ws://127.0.0.1:*; object-src 'none'; base-uri 'self'`;
          html = html.replace(
            /(<meta\s+http-equiv="Content-Security-Policy"\s+content=")[^"]*(")/i,
            (_, prefix, suffix) => `${prefix}${strictOfflineCsp}${suffix}`
          );

          // Remove redundant external JS/CSS files so dist/index.html is the single clean entry
          fs.rmSync(jsFile, { force: true });
          if (cssMatch) {
            const cssFile = path.join(distDir, cssMatch[1].replace(/^\.\//, ''));
            fs.rmSync(cssFile, { force: true });
          }
        }
      }

      fs.writeFileSync(indexPath, html, 'utf8');
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [offlineSingleFilePlugin()],
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
  },
  preview: {
    host: '127.0.0.1',
    port: 4173,
    strictPort: true,
  },
  build: {
    outDir: 'dist',
    assetsInlineLimit: 0,
    cssCodeSplit: false,
    modulePreload: false,
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        format: 'iife',
        name: 'SmartGreenhouseApp',
        inlineDynamicImports: true,
        entryFileNames: 'assets/greenhouse-app-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]',
      },
    },
  },
});
