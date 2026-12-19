import { use, type ComponentType } from 'react'

// '/my-portfolio/' on GitHub Pages → '/my-portfolio'
export const basename = import.meta.env.BASE_URL.replace(/\/$/, '')

type PageModule = { default: ComponentType }

export type LazyPage = ComponentType & { preload(): Promise<void> }

// Like React.lazy, but the page can be loaded *before* React renders it.
// main.tsx preloads the current page so hydration never suspends, and the
// prerendered HTML is taken over in one pass (no flash of the loading state).
function lazyPage(load: () => Promise<PageModule>): LazyPage {
  let loaded: ComponentType | undefined
  let pending: Promise<void> | undefined
  const preload = () =>
    (pending ??= load().then((module) => {
      loaded = module.default
    }))

  function Page() {
    if (!loaded) use(preload())
    const Loaded = loaded!
    return <Loaded />
  }
  return Object.assign(Page, { preload })
}

// Each realm is its own chunk. `source` is the module's path in Vite's build
// manifest: scripts/prerender.mjs uses it to preload that chunk from the HTML.
export const routes: { path: string; source: string; Page: LazyPage }[] = [
  {
    path: '/',
    source: 'src/realms/camp/CampPage.tsx',
    Page: lazyPage(() => import('../realms/camp/CampPage')),
  },
  {
    path: '/forge',
    source: 'src/realms/forge/ForgePage.tsx',
    Page: lazyPage(() => import('../realms/forge/ForgePage')),
  },
  {
    path: '/road',
    source: 'src/realms/road/RoadPage.tsx',
    Page: lazyPage(() => import('../realms/road/RoadPage')),
  },
  {
    path: '/vault',
    source: 'src/realms/vault/VaultPage.tsx',
    Page: lazyPage(() => import('../realms/vault/VaultPage')),
  },
  {
    path: '/post',
    source: 'src/realms/post/PostPage.tsx',
    Page: lazyPage(() => import('../realms/post/PostPage')),
  },
  {
    path: '/quick',
    source: 'src/realms/quick/QuickView.tsx',
    Page: lazyPage(() => import('../realms/quick/QuickView')),
  },
]

export const notFound = {
  source: 'src/realms/NotFound.tsx',
  Page: lazyPage(() => import('../realms/NotFound')),
}

// '/my-portfolio/forge/' → the Forge route; anything unknown → the 404 page.
export function routeForUrl(pathname: string) {
  const path = pathname.startsWith(basename) ? pathname.slice(basename.length) : pathname
  const clean = path.replace(/\/+$/, '') || '/'
  return routes.find((route) => route.path === clean) ?? notFound
}
