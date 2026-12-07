import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const apiTarget = process.env.API_TARGET || 'http://localhost:3000';
const swTemplate = fileURLToPath(new URL('./sw.js', import.meta.url));

// Gera sw.js no dist com um cache versionado pelo hash dos arquivos
// emitidos. Assim cada deploy invalida o cache antigo do service worker.
function versionedServiceWorker() {
  return {
    name: 'versioned-service-worker',
    apply: 'build',
    generateBundle(_options, bundle) {
      const hash = createHash('sha256');
      for (const fileName of Object.keys(bundle).sort()) hash.update(fileName);
      const version = hash.digest('hex').slice(0, 10);
      const source = readFileSync(swTemplate, 'utf8').replaceAll('__CACHE_VERSION__', version);
      this.emitFile({ type: 'asset', fileName: 'sw.js', source });
    },
  };
}

export default defineConfig({
  plugins: [react(), versionedServiceWorker()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: apiTarget,
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
