// Pages of the site: route, names and SEO text.
// Plain data only: the Vite config imports this to write per-route HTML at build time.

export const SITE_URL = 'https://thushidan.github.io/my-portfolio'

export const REALM_IDS = ['forge', 'road', 'vault', 'post'] as const
export type RealmId = (typeof REALM_IDS)[number]
export type PageId = 'camp' | RealmId | 'quick'

export type PageMeta = {
  id: PageId
  path: string
  name: string
  kind: string
  title: string
  description: string
  summary: string
  upcoming?: string[]
}

export const pages: Record<PageId, PageMeta> = {
  camp: {
    id: 'camp',
    path: '/',
    name: "Wanderer's Camp",
    kind: 'Home',
    title: 'Thushidan Pathmanathan · Interface Mage | Senior Software Engineer & UI/UX Engineer',
    description:
      "Step through the portal into Thushidan Pathmanathan's realm: a Senior Software Engineer and UI/UX Engineer with 6+ years shaping interfaces people can actually use.",
    summary: 'The portal, the campfire and the Wanderer who guides you.',
  },
  forge: {
    id: 'forge',
    path: '/forge',
    name: 'Arcane Forge',
    kind: 'Skills',
    title: 'Arcane Forge · Skills | Thushidan Pathmanathan',
    description:
      "Explore Thushidan Pathmanathan's skills as a constellation (React, JavaScript, Tailwind CSS, Sass, UX research, Figma) and brew a working UI component.",
    summary: 'His skills, mapped as constellations in the night sky.',
    upcoming: [
      'A skill constellation linking every skill to the kingdoms where it was used',
      'Design Alchemy: brew Figma frames, colour tokens and a type scale into a working component',
      'The WAVE lantern, revealing the accessibility checks behind this page',
    ],
  },
  road: {
    id: 'road',
    path: '/road',
    name: 'Kingdom Road',
    kind: 'Experience',
    title: 'Kingdom Road · Experience | Thushidan Pathmanathan',
    description:
      "Travel the road through Thushidan Pathmanathan's four kingdoms: Sana Commerce, Fat Beehive, Creo360 and Techlabs.",
    summary: 'Four kingdoms, from his first role to his current one.',
    upcoming: [
      'A winding road through Merchant Harbour, Hive Grove, Caravan Citadel and the Clockwork Sky Tower',
      'One original creature per kingdom, each with a small hands-on activity',
      'Role, period, highlights and stack for every job',
    ],
  },
  vault: {
    id: 'vault',
    path: '/vault',
    name: 'Relic Vault',
    kind: 'Case studies',
    title: 'Relic Vault · Case studies | Thushidan Pathmanathan',
    description:
      "Case studies from Thushidan Pathmanathan's work, from problem to process to result, plus a bug-hunting game.",
    summary: 'His work, displayed as relics with a lore page each.',
    upcoming: [
      'Floating relics that open into problem → process → result case studies',
      'The Bug Gremlin game: catch five UI bugs and watch each one get fixed',
    ],
  },
  post: {
    id: 'post',
    path: '/post',
    name: 'Owl Post',
    kind: 'Contact & CV',
    title: 'Owl Post · Contact | Thushidan Pathmanathan',
    description:
      'Send Thushidan Pathmanathan a message, find him on LinkedIn and Behance, and download his CV.',
    summary: 'Send a letter by owl, or open a sealed link.',
    upcoming: [
      'A spectral letter that folds, seals and flies off with an owl courier',
      'Sealed letters for LinkedIn, Behance and email',
      'The Scroll of Records: the CV, unlocked with a flourish once all four shards are found',
    ],
  },
  quick: {
    id: 'quick',
    path: '/quick',
    name: "Traveller's Shortcut",
    kind: 'Plain CV',
    title: 'Thushidan Pathmanathan · CV | Senior Software Engineer & UI/UX Engineer',
    description:
      "The fast, plain version of Thushidan Pathmanathan's portfolio: skills, experience, education and contact details on one page.",
    summary: 'Everything on one plain page, for travellers in a hurry.',
  },
}

export const isRealm = (id: PageId): id is RealmId => (REALM_IDS as readonly string[]).includes(id)

export function pageForPath(pathname: string): PageMeta | undefined {
  const clean = pathname.replace(/\/+$/, '') || '/'
  return Object.values(pages).find((page) => page.path === clean)
}
