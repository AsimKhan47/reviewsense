// vite.config.js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/reviewsenseapp/', // Keep production path
  server: {
    // You should remove these lines
    // https: true, // This is not needed
    // port: 5173,  // The CLI will handle this
    // host: '0.0.0.0' // The CLI will handle this
  },
  optimizeDeps: {
    include: ['@shopify/app-bridge', '@shopify/app-bridge/actions'],
  },
  ssr: {
    noExternal: ['@shopify/app-bridge', '@shopify/app-bridge/actions'],
  },
})