import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages project site: https://mirshadhussain.github.io/happy-new-year-2027/
  base: '/happy-new-year-2027/',
  plugins: [react(), tailwindcss()],
  build: {
    target: 'es2022',
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/__tests__/setup.ts',
    css: false,
    restoreMocks: true,
  },
})
