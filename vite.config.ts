import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'

import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

import { activeSeason, buildSeasonScript } from './src/lib/seasonal.ts'

const e2eCert = fileURLToPath(new URL('./e2e/certs/cert.pem', import.meta.url))
const e2eKey = fileURLToPath(new URL('./e2e/certs/key.pem', import.meta.url))
const e2eHttps = process.env.E2E_HTTPS === '1' && existsSync(e2eCert) && existsSync(e2eKey)

/** Seasonal layer: the inline <head> script that sets <html data-cc-season>
 *  before first paint (src/lib/seasonal.ts, README "Seasonal layer"). */
const seasonScript = (): Plugin => ({
  name: 'canary-cove-season-script',
  transformIndexHtml: () =>
    activeSeason ? [{ tag: 'script', children: buildSeasonScript(activeSeason), injectTo: 'head' }] : [],
})

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), seasonScript()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    // The page, plus a 404 that Vercel serves for any path that is not a file.
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        notFound: fileURLToPath(new URL('./404.html', import.meta.url)),
      },
      output: {
        // Code and CSS both entries share would otherwise be named after the
        // first shared module (src/lib/seasonal.ts); it is the app, not the
        // seasonal art, so name it plainly.
        chunkFileNames: ({ name }) => `assets/${name === 'seasonal' ? 'shared' : '[name]'}-[hash].js`,
        assetFileNames: ({ names }) => (names[0] === 'seasonal.css' ? 'assets/shared-[hash].css' : 'assets/[name]-[hash][extname]'),
      },
    },
  },
  preview: {
    allowedHosts: true,
    headers: {
      'Referrer-Policy': 'strict-origin',
    },
    https: e2eHttps
      ? {
          cert: readFileSync(e2eCert),
          key: readFileSync(e2eKey),
        }
      : undefined,
  },
})
