import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { cpSync } from 'node:fs';
import path from 'path';

function copyDbImageAssets(): Plugin {
  return {
    name: 'copy-db-image-assets',
    apply: 'build',
    closeBundle() {
      cpSync(
        path.resolve(__dirname, 'src/assets/image'),
        path.resolve(__dirname, 'dist/src/assets/image'),
        { recursive: true }
      );
    },
  };
}

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    copyDbImageAssets(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
});
