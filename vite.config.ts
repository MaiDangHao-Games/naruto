import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { localAccountSyncPlugin } from './scripts/localSyncPlugin.mjs';

export default defineConfig({
  plugins: [react(), localAccountSyncPlugin()],
  server: {
    port: 5173,
    host: true,
  },
});
