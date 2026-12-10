import type { IncomingMessage, ServerResponse } from 'http'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { handleVisualizerApiRequest } from './server/visualizer-api.mjs'

function javaVisualizerMiddleware(): Plugin {
  const attach = (middlewares: {
    use: (fn: (req: IncomingMessage, res: ServerResponse, next: () => void) => void) => void
  }) => {
    middlewares.use(async (req, res, next) => {
      if (req.url && req.url.startsWith('/api/java-')) {
        const handled = await handleVisualizerApiRequest(req, res)
        if (handled) return
      }
      next()
    })
  }
  return {
    name: 'dsa-atlas-java-visualizer-api',
    configureServer(server) {
      attach(server.middlewares)
    },
    configurePreviewServer(server) {
      attach(server.middlewares)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    javaVisualizerMiddleware(),
  ],
})
