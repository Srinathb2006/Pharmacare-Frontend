import { defineConfig } from 'vite'
import path from 'path'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    proxy: {
      '/api/auth': { 
        target: 'http://localhost:9092', 
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '')
      },
      '/api/users': { 
        target: 'http://localhost:9092', 
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '')
      },
      '/api/medicines': { target: 'http://localhost:9093', changeOrigin: true },
      '/api/dashboard': { target: 'http://localhost:9093', changeOrigin: true },
      '/api/suppliers': { target: 'http://localhost:9093', changeOrigin: true },
      '/api/purchase-orders': { target: 'http://localhost:9093', changeOrigin: true },
      '/api/billing': { target: 'http://localhost:8083', changeOrigin: true },
      '/api/bills': { target: 'http://localhost:8083', changeOrigin: true },
      '/api/reports': { target: 'http://localhost:8083', changeOrigin: true },
      '/api/prescriptions': { target: 'http://localhost:8083', changeOrigin: true },
      '/api/payment': { target: 'http://localhost:9095', changeOrigin: true },
      '/api/notifications': { 
        target: 'http://localhost:9096', 
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '')
      },
      '/api/password': { 
        target: 'http://localhost:9096', 
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '')
      },
      '/api/settings': { 
        target: 'http://localhost:9096', 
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
})
