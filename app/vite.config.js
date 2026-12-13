import { defineConfig } from 'vite';

/**
 * Enables direct offline launch via `file://` (double-click `dist/index.html` with zero server)
 * while keeping full compatibility with `http://127.0.0.1` / LAN intranet hosting and Vite dev HMR.
 */
function offlineFileProtocolPlugin() {
  return {
    name: 'offline-file-protocol',
    apply: 'build',
    enforce: 'post',
    transformIndexHtml(html) {
      return html
        .replace(/\s*<link\s+rel="modulepreload"[^>]*>\s*/gi, '\n')
        .replace(/<script\s+type="module"\s+crossorigin\s+src="([^"]+)"><\/script>/gi, '<script defer src="$1"></script>')
        .replace(/<script\s+type="module"\s+src="([^"]+)"><\/script>/gi, '<script defer src="$1"></script>')
        .replace(/<link\s+rel="stylesheet"\s+crossorigin\s+href="([^"]+)">/gi, '<link rel="stylesheet" href="$1">');
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [offlineFileProtocolPlugin()],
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
