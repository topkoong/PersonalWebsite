import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const server = 'http://127.0.0.1:5050';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    // While developing, API and sign-in requests go on to the Express server.
    proxy: { '/api': server, '/auth': server },
  },
});
