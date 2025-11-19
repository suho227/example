// vite.config.ts
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },

  css: {
    preprocessorOptions: {
      scss: {
        quietDeps: true,
        silenceDeprecations: ['import', 'global-builtin', 'color-functions'],
      },
    },
  },

server: {
  proxy: {
    '/api': { target: 'http://localhost:3000', changeOrigin: true,secure: false },
    '/assets': { target: 'http://localhost:3000', changeOrigin: true, secure: false},
  }
}
})
