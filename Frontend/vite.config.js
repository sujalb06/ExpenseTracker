// vite.config.js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// Integrating the new Tailwind v4 Vite plugin directly
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(), // This tells Vite to process Tailwind styles during build
  ],
})