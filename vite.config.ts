import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({
  base: process.env.VITE_BASE || '/contextive-ai/',
  plugins: [react()],
  server: { host: '0.0.0.0', allowedHosts: ['.preview.chatgpt.site'] },
  preview: { host: '0.0.0.0', allowedHosts: ['.preview.chatgpt.site'] },
})
