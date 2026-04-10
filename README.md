# Custom Favicon Generator

React + Vite app that generates favicon artwork with **Google Imagen 4** (Gemini API). Your **API key never reaches the browser**: the dev server and production `server.js` proxy `POST /api/imagen/predict` to Google using `GEMINI_API_KEY` on the server.

## Prerequisites

- Node.js 20+
- A [Google AI Studio](https://aistudio.google.com/) API key with **Imagen** access (see [Imagen on Gemini API](https://ai.google.dev/gemini-api/docs/imagen))

## Setup

1. Copy the example env file and add your key:
  ```bash
   cp .env.example .env
  ```
2. Edit `.env` and set `GEMINI_API_KEY`.
3. Install dependencies and start the dev server:
  ```bash
   npm install
   npm run dev
  ```
4. Open the printed local URL, set brand name and colors, then click **Generate New Icon**.

## Production build

```bash
npm run build
npm start
```

`server.js` serves `dist/` and the same `/api/imagen/predict` route. Set `GEMINI_API_KEY` (and optionally `PORT`) in the environment on the host.

## Scripts


| Command           | Description                                     |
| ----------------- | ----------------------------------------------- |
| `npm run dev`     | Vite dev server with Imagen proxy               |
| `npm run build`   | Production client bundle                        |
| `npm start`       | Express: static `dist` + API proxy              |
| `npm run preview` | Static preview; proxy works if key is in `.env` |


## Notes

- Generated images may include Google’s SynthID marking; see Google’s documentation.
- Imagen prompts are English-only per API docs.

