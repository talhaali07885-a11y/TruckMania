import { cwd } from 'node:process';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ command, mode }) => {
  const production = 'https://truckmania-backend.onrender.com';
  const configured = loadEnv(mode, cwd(), 'VITE_').VITE_API_URL;
  const origin = configured?.trim().replace(/\/+$/, '').replace(/\/api$/, '') || production;
  const build = command === 'build';
  if (build && origin !== production) {
    throw new Error('VITE_API_URL must point to the TruckMania Render backend.');
  }
  return {
    plugins: [react()],
    define: { 'import.meta.env.API_BASE': JSON.stringify(build ? origin + '/api' : '/api') },
    server: {
      port: 5173,
      strictPort: true,
      proxy: { '/api': { target: 'http://localhost:5001', changeOrigin: true } },
    },
    preview: { port: 4173, strictPort: true, proxy: {} },
  };
});
