// Runs after `vite build` and `vite build --ssr`: renders every page to static HTML.
// Visitors (and search engines) see the content before any JavaScript runs, and
// each page preloads its own code chunk so the browser can take over quickly.
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const ssrDir = join(root, 'dist-ssr')
const manifestPath = join(dist, '.vite', 'manifest.json')

const { render, routes, notFound, basename } = await import(
  pathToFileURL(join(ssrDir, 'entry-server.js')).href
)
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
const assetUrl = (file) => `${basename}/${file}`

// A page chunk plus every chunk it imports, minus the entry (already a <script>).
function chunksFor(key, found = new Map()) {
  const chunk = manifest[key]
  if (!chunk) throw new Error(`prerender: "${key}" is not in the build manifest. Update routes.tsx.`)
  if (found.has(key) || chunk.isEntry) return found
  found.set(key, chunk)
  for (const imported of chunk.imports ?? []) chunksFor(imported, found)
  return found
}

function preloadTags(source, html) {
  const tags = []
  for (const chunk of chunksFor(source).values()) {
    const href = assetUrl(chunk.file)
    if (!html.includes(href)) tags.push(`<link rel="modulepreload" crossorigin href="${href}">`)
    for (const css of chunk.css ?? []) {
      const cssHref = assetUrl(css)
      if (!html.includes(cssHref)) tags.push(`<link rel="stylesheet" crossorigin href="${cssHref}">`)
    }
  }
  return tags
}

// The two variable fonts used above the fold (Latin only), so text settles in its
// real typeface sooner and shifts less when it swaps in.
const fontTags = readdirSync(join(dist, 'assets'))
  .filter((file) => /^(cinzel|nunito)-latin-wght-normal-.*\.woff2$/.test(file))
  .map(
    (file) =>
      `<link rel="preload" as="font" type="font/woff2" crossorigin href="${assetUrl(`assets/${file}`)}">`,
  )

const targets = [
  ...routes.map((route) => ({
    url: `${basename}${route.path === '/' ? '/' : route.path}`,
    file: route.path === '/' ? 'index.html' : join(route.path.slice(1), 'index.html'),
    source: route.source,
  })),
  // GitHub Pages serves 404.html for every unknown address.
  { url: `${basename}/404`, file: '404.html', source: notFound.source },
]

for (const { url, file, source } of targets) {
  const path = join(dist, file)
  if (!existsSync(path)) throw new Error(`prerender: ${file} was not written by the realm-pages plugin.`)
  const html = readFileSync(path, 'utf8')
  const app = await render(url)
  const head = [...fontTags, ...preloadTags(source, html)].join('\n    ')
  const out = html
    .replace('</head>', () => `  ${head}\n  </head>`)
    .replace('<div id="root"></div>', () => `<div id="root">${app}</div>`)
  if (out === html || !out.includes(app)) throw new Error(`prerender: could not inject ${file}.`)
  writeFileSync(path, out)
  console.log(`prerendered ${url.padEnd(22)} → dist/${file} (${(app.length / 1024).toFixed(1)} kB)`)
}

// Build-only leftovers: nothing here should be deployed.
rmSync(join(dist, '.vite'), { recursive: true, force: true })
rmSync(ssrDir, { recursive: true, force: true })
