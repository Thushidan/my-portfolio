import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { owner } from './src/data/content'
import { pages, SITE_URL, type PageMeta } from './src/data/realms'

const root = dirname(fileURLToPath(import.meta.url))
// public/og-image.jpg is a frame of the 3D camp, captured from the built site.
const SHARE_ALT = `${owner.name}, Senior Software Engineer & UI/UX Engineer, beside Lumen's campfire in a moonlit forest`
const hasCv = existsSync(join(root, 'public', owner.cvFile))

const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function seoTags(page: PageMeta, { noindex = false } = {}) {
  const url = page.path === '/' ? `${SITE_URL}/` : `${SITE_URL}${page.path}/`
  const title = escapeHtml(page.title)
  const description = escapeHtml(page.description)
  return [
    '<!--seo:start-->',
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    noindex ? '<meta name="robots" content="noindex" />' : `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${SITE_URL}/og-image.jpg" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${escapeHtml(SHARE_ALT)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    '<!--seo:end-->',
  ].join('\n    ')
}

function personJsonLd() {
  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: owner.name,
    jobTitle: 'Senior Software Engineer',
    url: `${SITE_URL}/`,
    sameAs: Object.values(owner.links),
  }
  return `<script type="application/ld+json">${JSON.stringify(person)}</script>`
}

// Fills the <head> with SEO tags, then (at build) writes one HTML file per route
// so GitHub Pages serves /forge/, /road/ … directly, each with its own title.
// scripts/prerender.mjs then renders each page's content into its file.
function realmPages(): Plugin {
  let ssrBuild = false
  return {
    name: 'realm-pages',
    configResolved(config) {
      ssrBuild = Boolean(config.build.ssr)
    },
    transformIndexHtml(html) {
      return html.replace('<!--seo-->', seoTags(pages.camp)).replace('<!--jsonld-->', personJsonLd())
    },
    closeBundle() {
      if (ssrBuild) return
      const dist = join(root, 'dist')
      const indexPath = join(dist, 'index.html')
      if (!existsSync(indexPath)) return
      const html = readFileSync(indexPath, 'utf8')
      const swap = (tags: string) => html.replace(/<!--seo:start-->[\s\S]*?<!--seo:end-->/, tags)

      for (const page of Object.values(pages)) {
        if (page.path === '/') continue
        const dir = join(dist, page.path)
        mkdirSync(dir, { recursive: true })
        writeFileSync(join(dir, 'index.html'), swap(seoTags(page)))
      }
      const lost: PageMeta = {
        ...pages.camp,
        title: 'Lost in the mist | Thushidan Pathmanathan',
        description: 'This path leads nowhere. Return to the camp.',
      }
      writeFileSync(join(dist, '404.html'), swap(seoTags(lost, { noindex: true })))
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), tailwindcss(), realmPages()],
  // Served from https://thushidan.github.io/my-portfolio/ on GitHub Pages
  base: '/my-portfolio/',
  define: {
    __HAS_CV__: JSON.stringify(hasCv),
  },
  build: {
    // The manifest tells scripts/prerender.mjs which chunks each page needs.
    manifest: !isSsrBuild,
  },
}))
