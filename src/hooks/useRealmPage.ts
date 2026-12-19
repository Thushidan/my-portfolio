import { useEffect } from 'react'
import { isRealm, pages, SITE_URL, type PageId } from '../data/realms'
import { useGameStore } from '../store/useGameStore'

function setMeta(selector: string, attribute: 'content' | 'href', value: string) {
  document.head.querySelector(selector)?.setAttribute(attribute, value)
}

// Call once at the top of every route: sets the page title and description,
// starts the visitor at the top of the page, and marks the realm as visited.
export function useRealmPage(id: PageId) {
  const markVisited = useGameStore((state) => state.markVisited)

  useEffect(() => {
    const page = pages[id]
    const url = page.path === '/' ? `${SITE_URL}/` : `${SITE_URL}${page.path}/`
    document.title = page.title
    setMeta('meta[name="description"]', 'content', page.description)
    setMeta('link[rel="canonical"]', 'href', url)
    setMeta('meta[property="og:title"]', 'content', page.title)
    setMeta('meta[property="og:description"]', 'content', page.description)
    setMeta('meta[property="og:url"]', 'content', url)
    window.scrollTo({ top: 0, behavior: 'instant' })
    if (isRealm(id)) markVisited(id)
  }, [id, markVisited])
}
