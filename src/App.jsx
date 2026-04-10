import { useState } from 'react'
import {
  Copy,
  Check,
  ExternalLink,
  Image as ImageIcon,
  Settings,
  Download,
} from 'lucide-react'

const App = () => {
  const [iconUrl, setIconUrl] = useState(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [copySuccess, setCopySuccess] = useState('')
  const [imageScale, setImageScale] = useState(1.0)
  const [brandName, setBrandName] = useState('ComodoIdea')
  const [colors, setColors] = useState({
    primary: '#f97315',
    secondary: '#282828',
    accent: '#3b82f6',
  })
  const [showBrandLabel, setShowBrandLabel] = useState(true)
  const [labelPart1, setLabelPart1] = useState('Comodo')
  const [labelPart2, setLabelPart2] = useState('Idea')
  const [errorMessage, setErrorMessage] = useState('')

  const hexToRgb = (hex) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
    return result
      ? `rgb(${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)})`
      : hex
  }

  const generateIcon = async () => {
    setIsGenerating(true)
    setErrorMessage('')

    const words = brandName.trim().split(/(?=[A-Z])|[\s_-]+/).filter(Boolean)
    const initials =
      words.length > 1
        ? (words[0][0] + words[1][0]).toUpperCase()
        : (brandName.substring(0, 2).toUpperCase() || 'AB')

    let w1 = labelPart1.trim()
    let w2 = labelPart2.trim()
    if (showBrandLabel && !w1 && !w2 && brandName.trim()) {
      w1 = brandName.trim()
    }

    const useWordmarkInIcon = showBrandLabel && (w1.length > 0 || w2.length > 0)
    const p = hexToRgb(colors.primary)
    const s = hexToRgb(colors.secondary)
    const a = hexToRgb(colors.accent)

    let prompt
    if (useWordmarkInIcon) {
      const textRules =
        w1 && w2
          ? `Inside the SAME square canvas, below the symbol, render exactly one horizontal wordmark line with no line break: first render the characters "${w1}" in ${s}, immediately followed by the characters "${w2}" in ${a}. Both substrings must sit on the same baseline and stay fully inside the icon with padding.`
          : `Inside the SAME square canvas, render the text "${w1 || w2}" in ${s} below or beside the symbol, fully inside the icon with padding.`

      prompt = `Square 1:1 app icon, flat vector, clean corporate logo lockup on solid white background.

Upper area: a compact abstract monogram or symbol inspired by the letters "${initials}", using ${p}, ${s}, and ${a} in the graphic shapes only.

${textRules}

CRITICAL:
- The wordmark must be drawn INSIDE the icon square — not below the square as a separate strip. Nothing may extend outside the rounded square frame.
- Keep total text under 24 characters. Clean sans-serif, highly legible when shrunk to a favicon.
- Do not paint RGB numbers, hex codes, or the words VECTOR or EPS on the image.
- No decorative watermark text.`
    } else {
      prompt = `A single, isolated flat vector graphic app icon. A minimalist, abstract geometric corporate logo. The central symbol is a stylized, modern shape inspired by the letters "${initials}".
Color palette: ${p}, ${s}, and ${a}.
Solid white background.

CRITICAL INSTRUCTIONS:
- ABSOLUTELY NO TEXT. DO NOT write any numbers, letters, RGB values, or color codes anywhere on the image.
- NO watermarks. DO NOT write "VECTOR", "EPS", or any other labels.
- The output must be purely the visual geometric shape, zero typography.`
    }

    try {
      const response = await fetch('/api/imagen/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          instances: [{ prompt }],
          parameters: { sampleCount: 1, aspectRatio: '1:1' },
        }),
      })

      const text = await response.text()
      let result
      try {
        result = JSON.parse(text)
      } catch {
        setErrorMessage(text.slice(0, 500) || 'Invalid response from server.')
        setIconUrl(null)
        return
      }

      if (!response.ok) {
        const msg =
          result?.error?.message ||
          result?.error?.status ||
          (typeof result?.error === 'string' ? result.error : JSON.stringify(result))
        setErrorMessage(msg || `Request failed (${response.status})`)
        setIconUrl(null)
        return
      }

      const b64 = result.predictions?.[0]?.bytesBase64Encoded
      if (b64) {
        setIconUrl(`data:image/png;base64,${b64}`)
      } else {
        setErrorMessage('No image in API response. Try again or check the model output.')
        setIconUrl(null)
      }
    } catch (error) {
      console.error('Icon generation failed:', error)
      setErrorMessage(error?.message || 'Network error.')
      setIconUrl(null)
    } finally {
      setIsGenerating(false)
    }
  }

  const applyLabelFromBrandName = () => {
    const parts = brandName.trim().split(/(?=[A-Z])/).filter(Boolean)
    if (parts.length >= 2) {
      setLabelPart1(parts[0])
      setLabelPart2(parts.slice(1).join(''))
    } else if (parts.length === 1) {
      setLabelPart1(parts[0])
      setLabelPart2('')
    }
  }

  const downloadCompositePng = () => {
    if (!iconUrl) return
    const a = document.createElement('a')
    a.href = iconUrl
    a.download = 'favicon.png'
    a.click()
  }

  const copyToClipboard = (text, label) => {
    const el = document.createElement('textarea')
    el.value = text
    document.body.appendChild(el)
    el.select()
    document.execCommand('copy')
    document.body.removeChild(el)
    setCopySuccess(label)
    setTimeout(() => setCopySuccess(''), 2000)
  }

  const htmlCode = `<!-- Favicon Package (Recommended Structure) -->
<link rel="icon" type="image/png" href="/favicon-96x96.png" sizes="96x96" />
<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
<link rel="shortcut icon" href="/favicon.ico" />
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
<meta name="apple-mobile-web-app-title" content="Portfolio" />
<link rel="manifest" href="/site.webmanifest" />`

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans text-slate-900">
      <div className="max-w-4xl mx-auto rounded-2xl shadow-xl border border-slate-200 bg-white">
        <div className="bg-slate-900 p-6 text-white flex justify-between items-center rounded-t-2xl">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Settings className="w-6 h-6 text-cyan-400" />
              Custom Favicon Generator
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              Create AI-generated favicons for any brand
            </p>
          </div>
          <div className="flex flex-wrap gap-2 justify-end">
            {iconUrl ? (
              <button
                type="button"
                onClick={downloadCompositePng}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Download PNG
              </button>
            ) : null}
            <button
              type="button"
              onClick={generateIcon}
              disabled={isGenerating}
              className="px-4 py-2 bg-blue-500 hover:bg-blue-400 disabled:bg-slate-700 rounded-lg text-sm font-medium transition-colors"
            >
              {isGenerating ? 'Generating...' : 'Generate New Icon'}
            </button>
          </div>
        </div>

        <div className="px-6 pt-6 md:px-10 md:pt-8 pb-6 bg-slate-50 border-b border-slate-100 space-y-5">
          <div className="flex flex-col md:flex-row gap-6 md:items-end">
            <div className="flex-1 w-full">
              <label className="block text-xs font-semibold text-slate-600 mb-2">
                Brand Name (Used for Initials & AI Context)
              </label>
              <input
                type="text"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 bg-white font-medium"
                placeholder="e.g. My Awesome App"
              />
            </div>
            <div className="flex gap-4 shrink-0">
              <div className="flex flex-col items-center">
                <label className="block text-xs font-semibold text-slate-600 mb-2">Color 1</label>
                <input
                  type="color"
                  value={colors.primary}
                  onChange={(e) => setColors({ ...colors, primary: e.target.value })}
                  className="w-10 h-10 rounded cursor-pointer border-0 p-0 shadow-sm"
                  title="Primary Color"
                />
              </div>
              <div className="flex flex-col items-center">
                <label className="block text-xs font-semibold text-slate-600 mb-2">Color 2</label>
                <input
                  type="color"
                  value={colors.secondary}
                  onChange={(e) => setColors({ ...colors, secondary: e.target.value })}
                  className="w-10 h-10 rounded cursor-pointer border-0 p-0 shadow-sm"
                  title="Secondary Color"
                />
              </div>
              <div className="flex flex-col items-center">
                <label className="block text-xs font-semibold text-slate-600 mb-2">Color 3</label>
                <input
                  type="color"
                  value={colors.accent}
                  onChange={(e) => setColors({ ...colors, accent: e.target.value })}
                  className="w-10 h-10 rounded cursor-pointer border-0 p-0 shadow-sm"
                  title="Accent Color"
                />
              </div>
            </div>
          </div>

          <div className="rounded-xl border-2 border-slate-200 bg-white p-4 md:p-5 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-3">
              Text inside icon (AI wordmark)
            </p>
            <div className="flex flex-wrap items-center gap-3 md:gap-4">
              <span id="brand-label-toggle-desc" className="text-sm font-semibold text-slate-800">
                Include wordmark in icon
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={showBrandLabel}
                aria-labelledby="brand-label-toggle-desc"
                title={
                  showBrandLabel
                    ? 'ON: Imagen draws text inside the square'
                    : 'OFF: symbol only, no text in image'
                }
                onClick={() => setShowBrandLabel((v) => !v)}
                className={`inline-flex h-10 min-h-[2.5rem] w-[4.5rem] min-w-[4.5rem] shrink-0 cursor-pointer items-center rounded-full border-2 border-slate-400/80 p-1 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 ${
                  showBrandLabel
                    ? 'justify-end bg-cyan-600 border-cyan-700'
                    : 'justify-start bg-slate-200 border-slate-400'
                }`}
              >
                <span
                  aria-hidden
                  className="pointer-events-none inline-block h-7 w-7 shrink-0 rounded-full bg-white shadow-md ring-1 ring-slate-900/10"
                />
              </button>
              <span
                className={`inline-flex min-w-[2rem] items-center justify-center rounded px-2 py-0.5 text-xs font-bold tabular-nums ${
                  showBrandLabel ? 'bg-cyan-100 text-cyan-800' : 'bg-slate-200 text-slate-600'
                }`}
              >
                {showBrandLabel ? 'ON' : 'OFF'}
              </span>
              <span className="text-xs text-slate-500">Segments use Color 2 + Color 3 in the prompt</span>
            </div>
            {showBrandLabel ? (
              <>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-2">
                      Text segment 1 (Color 2)
                    </label>
                    <input
                      type="text"
                      value={labelPart1}
                      onChange={(e) => setLabelPart1(e.target.value)}
                      className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 bg-white font-medium"
                      placeholder="e.g. Comodo"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-2">
                      Text segment 2 (Color 3)
                    </label>
                    <input
                      type="text"
                      value={labelPart2}
                      onChange={(e) => setLabelPart2(e.target.value)}
                      className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 bg-white font-medium"
                      placeholder="e.g. Idea"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={applyLabelFromBrandName}
                  className="mt-3 text-sm text-cyan-700 font-medium hover:underline"
                >
                  Fill segments from brand name (camelCase split)
                </button>
              </>
            ) : null}
          </div>
        </div>

        {errorMessage ? (
          <div className="mx-6 mt-4 md:mx-10 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {errorMessage}
          </div>
        ) : null}

        <div className="p-6 md:p-10 grid md:grid-cols-2 gap-10">
          <section>
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <ImageIcon className="w-5 h-5" />
              Icon Preview
            </h2>

            <div className="bg-slate-100 rounded-xl p-8 flex items-center justify-center min-h-[300px] border-2 border-dashed border-slate-200 relative overflow-x-auto overflow-y-visible">
              {isGenerating ? (
                <div className="flex flex-col items-center gap-3">
                  <div className="w-10 h-10 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin" />
                  <p className="text-slate-500 text-sm animate-pulse">Designing your favicon...</p>
                </div>
              ) : iconUrl ? (
                <div className="flex flex-col items-center w-full">
                  <div className="w-full max-w-[240px] mb-6 flex items-center gap-3 bg-white px-4 py-2 rounded-lg border border-slate-200 shadow-sm">
                    <span className="text-xs font-semibold text-slate-600">Scale</span>
                    <input
                      type="range"
                      min="0.3"
                      max="1.5"
                      step="0.05"
                      value={imageScale}
                      onChange={(e) => setImageScale(parseFloat(e.target.value))}
                      className="flex-1 accent-orange-500 h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                    />
                    <span className="text-xs text-slate-500 w-10 text-right font-mono">
                      {Math.round(imageScale * 100)}%
                    </span>
                  </div>

                  <div className="mb-6 flex flex-col items-center w-full">
                    <div className="w-48 h-48 rounded-2xl shadow-lg bg-white mx-auto overflow-hidden flex items-center justify-center">
                      <img
                        src={iconUrl}
                        alt="Generated Icon"
                        style={{ transform: `scale(${imageScale})` }}
                        className="w-full h-full object-cover transition-transform"
                      />
                    </div>
                  </div>
                  <div className="flex justify-center gap-4">
                    <div className="flex flex-col items-center gap-1">
                      <div className="w-8 h-8 bg-white border border-slate-200 rounded flex items-center justify-center p-1 overflow-hidden">
                        <img
                          src={iconUrl}
                          style={{ transform: `scale(${imageScale})` }}
                          className="w-full h-full object-cover transition-transform"
                          alt="16x16"
                        />
                      </div>
                      <span className="text-[10px] text-slate-500 font-mono">16px</span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <div className="w-12 h-12 bg-white border border-slate-200 rounded flex items-center justify-center p-1 overflow-hidden">
                        <img
                          src={iconUrl}
                          style={{ transform: `scale(${imageScale})` }}
                          className="w-full h-full object-cover transition-transform"
                          alt="32x32"
                        />
                      </div>
                      <span className="text-[10px] text-slate-500 font-mono">32px</span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <div className="w-20 h-20 bg-white border border-slate-200 rounded flex items-center justify-center p-1 overflow-hidden">
                        <img
                          src={iconUrl}
                          style={{ transform: `scale(${imageScale})` }}
                          className="w-full h-full object-cover transition-transform"
                          alt="180x180"
                        />
                      </div>
                      <span className="text-[10px] text-slate-500 font-mono">180px</span>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-slate-400 text-center">
                  Click &quot;Generate New Icon&quot; to create a favicon. The API key stays on the
                  server (set <code className="font-mono text-slate-600">GEMINI_API_KEY</code> in{' '}
                  <code className="font-mono text-slate-600">.env</code>).
                </p>
              )}
            </div>

            <div className="mt-6 bg-amber-50 border border-amber-200 p-4 rounded-lg space-y-2">
              <p className="text-sm text-amber-800">
                <strong>Tip:</strong> With wordmark ON, text is requested inside the icon via the
                model (may need a few regenerations for clean lettering). Export PNG and convert to{' '}
                <code>.ico</code> / <code>.svg</code> with an external favicon tool if needed.
              </p>
              <p className="text-sm text-amber-800">
                <strong>Note:</strong> Imagen outputs may include Google&apos;s SynthID marking per
                Google&apos;s documentation; visible watermarks can still appear despite prompt
                instructions.
              </p>
            </div>
          </section>

          <section className="flex flex-col gap-6">
            <div>
              <h2 className="text-lg font-semibold mb-4 flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Copy className="w-5 h-5" /> Installation Code
                </span>
                {copySuccess === 'html' ? (
                  <span className="text-xs text-green-600 flex items-center gap-1">
                    <Check className="w-3 h-3" /> Copied!
                  </span>
                ) : null}
              </h2>
              <div className="relative group">
                <pre className="bg-slate-900 text-slate-300 p-4 rounded-xl overflow-x-auto text-xs font-mono leading-relaxed">
                  {htmlCode}
                </pre>
                <button
                  type="button"
                  onClick={() => copyToClipboard(htmlCode, 'html')}
                  className="absolute top-2 right-2 p-2 bg-slate-800 hover:bg-slate-700 rounded-md text-white opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 p-4 rounded-xl">
              <h3 className="text-blue-900 font-bold text-sm mb-2 flex items-center gap-2">
                <ExternalLink className="w-4 h-4" /> Recommended Implementation Steps
              </h3>
              <ol className="text-xs text-blue-800 space-y-2 list-decimal ml-4">
                <li>
                  Right-click the preview image and <strong>Save Image As...</strong>
                </li>
                <li>
                  Visit a favicon generator (like{' '}
                  <span className="font-semibold underline">realfavicongenerator.net</span>) to
                  convert this PNG into a full ZIP package (including .ico, .svg, and manifest).
                </li>
                <li>
                  Extract the files into your project&apos;s <code>/public</code> folder.
                </li>
                <li>
                  Add the copied code to your <code>&lt;head&gt;</code> (index.html or RootLayout).
                </li>
              </ol>
            </div>
          </section>
        </div>

        <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex justify-between items-center text-xs text-slate-500 rounded-b-2xl">
          <p>© 2026 Custom Favicon Asset Assistant</p>
          <p>Generated for: any dynamic project</p>
        </div>
      </div>
    </div>
  )
}

export default App
