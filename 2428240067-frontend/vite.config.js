import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  // Browser mengirim /api/menu. Express UTS menerima /menu.
  const proxy = {
    '/api': {
      target: env.API_TARGET || 'http://127.0.0.1:3000',
      changeOrigin: true,
      rewrite: path => path.replace(/^\/api(?=\/|$)/, ''),
    },
  };
  return {
    plugins: [react()],
    server: { host: 'localhost', port: 5173, strictPort: true, proxy },
    preview: { host: 'localhost', port: 4173, strictPort: true, proxy },
  };
});
