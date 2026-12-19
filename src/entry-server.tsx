import { StrictMode } from 'react'
import { prerender } from 'react-dom/static'
import { StaticRouter } from 'react-router'
import App from './app/App'
import { basename, notFound, routes } from './app/routes'

// Build-time only: scripts/prerender.mjs calls this to turn each page into HTML.
export async function render(url: string): Promise<string> {
  const { prelude } = await prerender(
    <StrictMode>
      <StaticRouter basename={basename} location={url}>
        <App />
      </StaticRouter>
    </StrictMode>,
    // Keep every section inline. By default React moves large sections to the end
    // of the HTML and reveals them with a script, which hides content without JS.
    { progressiveChunkSize: Number.POSITIVE_INFINITY },
  )
  return new Response(prelude).text()
}

export { basename, notFound, routes }
