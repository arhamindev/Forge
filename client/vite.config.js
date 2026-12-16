import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const projectRoot = fileURLToPath(new URL('..', import.meta.url))

export default defineConfig(({ command }) => {
  const devSession = command === 'serve' ? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}` : ''
  return {
    define: {
      'globalThis.__FORGE_DEV_SESSION__': JSON.stringify(devSession),
    },
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
        '@shared': fileURLToPath(new URL('../shared', import.meta.url)),
      },
    },
    server: {
      fs: {
        allow: [projectRoot],
      },
      proxy: {
        '/api': 'http://127.0.0.1:3001',
      },
    },
  }
})
