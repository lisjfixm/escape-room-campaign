import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {defineConfig} from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(() => {
  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      chunkSizeWarningLimit: 700,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/three')) {
              return 'three-vendor';
            }
            if (id.includes('node_modules/react')) {
              return 'react-vendor';
            }
            if (
              id.includes('/src/engine/propKit') ||
              id.includes('/src/engine/campaignProps') ||
              id.includes('/src/engine/modular3dKit')
            ) {
              return 'campaign-props';
            }
            if (
              id.includes('/src/engine/rooms/campaignRoomBuilder') ||
              id.includes('/src/engine/v7RoomEnricher') ||
              id.includes('/src/engine/stateVariants')
            ) {
              return 'campaign-rooms';
            }
            if (id.includes('/src/game/v7Reinforcement') || id.includes('/src/game/campaignData')) {
              return 'campaign-data';
            }
            return undefined;
          },
        },
      },
    },
    server: {
      // Optional dev toggle: set DISABLE_HMR=true to disable HMR and file watching.
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
