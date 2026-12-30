import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  // True only on Vercel preview deployments (any branch other than main)
  define: { __IS_PREVIEW__: JSON.stringify(process.env.VERCEL_ENV === 'preview') },
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000,
    open: true
  }
});
