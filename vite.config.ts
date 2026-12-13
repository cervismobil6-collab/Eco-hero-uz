import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig, type Plugin } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function copyCesiumAssetsPlugin(): Plugin {
  return {
    name: 'ecohero-copy-cesium-assets',
    apply: 'build',
    closeBundle() {
      const cesiumSrc = path.resolve(__dirname, 'node_modules/cesium/Build/Cesium');
      const cesiumDest = path.resolve(__dirname, 'dist/cesium');
      if (!fs.existsSync(cesiumSrc)) return;

      fs.mkdirSync(cesiumDest, { recursive: true });
      const runtimeEntries = ['Cesium.js', 'Assets', 'Widgets', 'Workers', 'ThirdParty'];
      for (const entry of runtimeEntries) {
        const srcPath = path.join(cesiumSrc, entry);
        const destPath = path.join(cesiumDest, entry);
        if (!fs.existsSync(srcPath)) continue;
        fs.cpSync(srcPath, destPath, {
          recursive: true,
          force: true,
          filter: (item) => !item.endsWith('.map'),
        });
      }
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      copyCesiumAssetsPlugin(),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, 'src'),
      },
      dedupe: ['react', 'react-dom', 'react/jsx-runtime', 'react/jsx-dev-runtime'],
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) return;
            if (id.includes('/three/')) return 'vendor-three';
            if (id.includes('/firebase/') || id.includes('/@firebase/')) return 'vendor-firebase';
            if (id.includes('/framer-motion/') || id.includes('/motion/')) return 'vendor-motion';
            if (id.includes('/maplibre-gl/') || id.includes('/supercluster/')) return 'vendor-maps';
            if (id.includes('/lucide-react/')) return 'vendor-icons';
          },
        },
      },
    },
    optimizeDeps: {
      include: [
        'react',
        'react-dom',
        'react-dom/client',
        'react/jsx-runtime',
        'react/jsx-dev-runtime',
        'lucide-react',
        'framer-motion',
        'motion',
        'qrcode',
        'canvas-confetti',
        'idb',
        'firebase/app',
        'firebase/auth',
        'firebase/firestore',
        '@vis.gl/react-google-maps',
        'maplibre-gl',
      ],
    },
    server: {
      allowedHosts: true as const,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
