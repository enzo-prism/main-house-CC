import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'

import NotFound from './not-found.tsx'
import './styles.css'
import './seasonal.css'

// dist/404.html is prerendered (scripts/prerender.mjs); the dev server
// serves an empty root.
const root = document.getElementById('root')!
const page = (
  <StrictMode>
    <NotFound />
  </StrictMode>
)
if (root.hasChildNodes()) hydrateRoot(root, page)
else createRoot(root).render(page)
