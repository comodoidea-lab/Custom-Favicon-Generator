import 'dotenv/config'
import express from 'express'
import path from 'path'
import { fileURLToPath } from 'url'
import { forwardImagenRequest } from './imagen-proxy.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()
app.use(express.json({ limit: '2mb' }))

app.post('/api/imagen/predict', async (req, res) => {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    res.status(503).json({
      error: {
        message:
          'GEMINI_API_KEY is not set. Set it in the environment or a .env file next to server.js.',
      },
    })
    return
  }
  try {
    const bodyString = JSON.stringify(req.body)
    const { status, text } = await forwardImagenRequest(bodyString, apiKey)
    res.status(status).type('application/json').send(text)
  } catch (err) {
    res.status(502).json({ error: { message: err?.message || 'Proxy request failed' } })
  }
})

const dist = path.join(__dirname, 'dist')
app.use(express.static(dist))
app.get('*', (req, res) => {
  res.sendFile(path.join(dist, 'index.html'))
})

const port = Number(process.env.PORT) || 3000
app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`)
})
