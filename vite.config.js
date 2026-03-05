import { defineConfig, loadEnv } from 'vite'
import path from 'path'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [
      react(),
      tailwindcss(),
    ],
    server: {
      proxy: {
        '/api/auth': {
          target: env.VITE_AUTH_URL,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, '')
        },
        '/api/users': {
          target: env.VITE_AUTH_URL,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, '')
        },
        '/api/medicines': { target: env.VITE_INVENTORY_URL, changeOrigin: true },
        '/api/dashboard': { target: env.VITE_BILLING_URL, changeOrigin: true },
        '/api/suppliers': { target: env.VITE_INVENTORY_URL, changeOrigin: true },
        '/api/purchase-orders': { target: env.VITE_INVENTORY_URL, changeOrigin: true },
        '/api/billing': { target: env.VITE_BILLING_URL, changeOrigin: true },
        '/api/bills': { target: env.VITE_BILLING_URL, changeOrigin: true },
        '/api/reports/export': { target: env.VITE_REPORT_URL, changeOrigin: true },
        '/api/reports': { target: env.VITE_BILLING_URL, changeOrigin: true },
        '/api/prescriptions': { target: env.VITE_BILLING_URL, changeOrigin: true },
        '/api/payment': { target: env.VITE_PAYMENT_URL, changeOrigin: true },
        '/api/notifications': {
          target: env.VITE_NOTIFICATION_URL,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, '')
        },
        '/api/password': {
          target: env.VITE_NOTIFICATION_URL,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, '')
        },
        '/api/settings': {
          target: env.VITE_NOTIFICATION_URL,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, '')
        },
      },
    },
    resolve: {
      alias: {
        // Alias @ to the src directory
        '@': path.resolve(new URL('.', import.meta.url).pathname, 'src'),
      },
    },
  }
})
