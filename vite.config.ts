import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'

// Situs diterbitkan di akar akbarl090.github.io. BASE hanya dipakai untuk pratinjau di alamat lain.
export default defineConfig({
  base: process.env.PREVIEW_BUILD ? './' : '/',
  plugins: [react(), tailwind()],
  // Three.js dimuat terpisah saat demo Studio mendekati layar.
  build: { chunkSizeWarningLimit: 600 },
  server: { host: '127.0.0.1' },
})
