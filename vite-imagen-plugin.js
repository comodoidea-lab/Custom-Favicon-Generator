import { loadEnv } from 'vite'
import { forwardImagenRequest } from './imagen-proxy.js'

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    req.on('data', (c) => chunks.push(c))
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

function attachMiddleware(server) {
  server.middlewares.use(async (req, res, next) => {
    const pathname = req.url?.split('?')[0] ?? ''
    if (pathname !== '/api/imagen/predict' || req.method !== 'POST') {
      next()
      return
    }

    const mode = server.config.mode
    const env = loadEnv(mode, process.cwd(), 'GEMINI_')
    const apiKey = env.GEMINI_API_KEY || process.env.GEMINI_API_KEY

    if (!apiKey) {
      res.statusCode = 503
      res.setHeader('Content-Type', 'application/json; charset=utf-8')
      res.end(
        JSON.stringify({
          error: {
            message:
              'GEMINI_API_KEY is not set. Add it to .env in the project root and restart the dev server.',
          },
        }),
      )
      return
    }

    try {
      const body = await readBody(req)
      const { status, text } = await forwardImagenRequest(body, apiKey)
      res.statusCode = status
      res.setHeader('Content-Type', 'application/json; charset=utf-8')
      res.end(text)
    } catch (err) {
      res.statusCode = 502
      res.setHeader('Content-Type', 'application/json; charset=utf-8')
      res.end(
        JSON.stringify({
          error: { message: err?.message || 'Proxy request failed' },
        }),
      )
    }
  })
}

export function imagenProxyPlugin() {
  return {
    name: 'imagen-proxy',
    configureServer(server) {
      attachMiddleware(server)
    },
    configurePreviewServer(server) {
      attachMiddleware(server)
    },
  }
}
