import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'

import App from './App.tsx'
import NotFound from './not-found.tsx'

/** Used at build time only: scripts/prerender.mjs writes these into dist/index.html and dist/404.html. */
export function render() {
  return renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

export function renderNotFound() {
  return renderToString(
    <StrictMode>
      <NotFound />
    </StrictMode>,
  )
}
