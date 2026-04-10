const IMAGEN_URL =
  'https://generativelanguage.googleapis.com/v1beta/models/imagen-4.0-generate-001:predict'

/**
 * Forwards the raw JSON body string to Google Imagen predict.
 * @param {string} bodyString
 * @param {string} apiKey
 * @returns {Promise<{ status: number; text: string }>}
 */
export async function forwardImagenRequest(bodyString, apiKey) {
  const res = await fetch(IMAGEN_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: bodyString,
  })
  const text = await res.text()
  return { status: res.status, text }
}
