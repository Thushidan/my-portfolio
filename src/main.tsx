import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import '@fontsource-variable/cinzel/wght.css'
import '@fontsource-variable/nunito/wght.css'
import '@fontsource-variable/nunito/wght-italic.css'
import './styles/globals.css'
import App from './app/App'
import { basename, routeForUrl } from './app/routes'

const container = document.getElementById('root')!
const app = (
  <StrictMode>
    <BrowserRouter basename={basename}>
      <App />
    </BrowserRouter>
  </StrictMode>
)

// Built pages arrive already rendered (scripts/prerender.mjs): load this page's
// code first, then take over the existing HTML. The dev server renders from scratch.
void routeForUrl(window.location.pathname)
  .Page.preload()
  .catch(() => {})
  .then(() => {
    if (container.hasChildNodes()) hydrateRoot(container, app)
    else createRoot(container).render(app)
  })
