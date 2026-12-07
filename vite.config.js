import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Izinkan host preview sandbox (pola *.e2b.app) dan localhost
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    allowedHosts: ['.e2b.app', 'localhost', '.localhost'],
    hmr: { clientPort: 443 },
  },
  preview: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    allowedHosts: ['.e2b.app', 'localhost', '.localhost'],
  },
})
