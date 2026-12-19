// Source of truth for everything the site says about Thushidan.
// Components read from here; nothing personal is hard-coded elsewhere.

export const owner = {
  name: 'Thushidan Pathmanathan',
  title: 'Interface Mage', // fantasy title
  realTitle: 'Senior Software Engineer · UI/UX Engineer',
  tagline: '6+ years shaping worlds people can actually use.',
  location: 'Sri Lanka',
  email: 'robertthushidan@gmail.com',
  links: {
    linkedin: 'https://www.linkedin.com/in/thushidan-pathmanathan/',
    behance: 'https://www.behance.net/robertthushid',
  },
  cvFile: '/Thushidan_Pathmanathan_CV.pdf',
  profile:
    'IT professional with 6+ years designing websites, developing software and managing databases. Strong technical expertise combined with excellent interpersonal skills; driven by challenges and passionate about using technology to create meaningful solutions for people and organisations.',
  education: 'BSc (Hons) Computing — Buckinghamshire New University',
}

// Never publish reference names or contact details.
export const referencesNote = 'References available on request.'

export type SkillGroupId = 'frontend' | 'apprentice' | 'design' | 'data' | 'tools' | 'perf' | 'methods'

export type SkillGroup = {
  label: string // fantasy name, used in the realms
  plain: string // plain name, used in the Traveller's shortcut
  items: string[]
  growing?: boolean // still learning: render dimmer, "growing"
}

export const skills: Record<SkillGroupId, SkillGroup> = {
  frontend: {
    label: 'Frontend Sorcery',
    plain: 'Frontend',
    items: ['React JS', 'JavaScript', 'Sass', 'jQuery', 'Tailwind CSS'],
  },
  apprentice: {
    label: 'Apprentice Spells',
    plain: 'Currently learning',
    items: ['Next JS', 'Node JS'],
    growing: true,
  },
  design: {
    label: 'Design Divination',
    plain: 'Design & UX',
    items: ['UX Research & Development', 'UX Audit & Metrics', 'UI Design & Implementation'],
  },
  data: { label: 'Data Vaults', plain: 'Databases', items: ['MySQL', 'Firebase'] },
  tools: { label: 'Artificer Tools', plain: 'Tools', items: ['Figma', 'Google Stitch', 'Git', 'GitHub'] },
  perf: { label: 'Seer Instruments', plain: 'Performance & accessibility', items: ['GTmetrix', 'WAVE'] },
  methods: { label: 'Rituals', plain: 'Methodologies', items: ['Agile Scrum', 'Waterfall'] },
}

export type KingdomId = 'harbour' | 'hive' | 'citadel' | 'tower'

export type Kingdom = {
  id: KingdomId
  realm: string
  company: string
  role: string
  period: string
  about: string
  highlights: string[]
  stack: string[]
  creature: string
  accent: string
}

// Chronological order: the Kingdom Road is walked from first job to current one.
export const kingdoms: Kingdom[] = [
  {
    id: 'harbour',
    realm: 'Merchant Harbour',
    company: 'Sana Commerce Sri Lanka',
    role: 'Junior Frontend Software Engineer',
    period: 'Sep 2021 – Jan 2024',
    about: 'ERP-integrated e-commerce platform for manufacturers, distributors and wholesalers.',
    highlights: [
      'Designed and developed scalable multi-store platform templates in Sana CMS for starter-site customers.',
      'Delivered daily tasks with CSS, SCSS and JavaScript in close collaboration with the team.',
    ],
    stack: ['CSS', 'SCSS', 'JavaScript', 'Sana CMS'],
    creature: 'Trader crab',
    accent: '#3BA4FF',
  },
  {
    id: 'hive',
    realm: 'Hive Grove',
    company: 'Fat Beehive (UK)',
    role: 'Front End Developer',
    period: 'Jan 2024 – Jan 2025',
    about: 'Digital agency for nonprofits — charities, NGOs and other nonprofits.',
    highlights: [
      'Built and maintained websites on the custom Honeycomb CMS (v1 & v2).',
      'Led an internal SCSS design system used across multiple charity websites, pixel-perfect to Figma.',
      'Worked with cross-functional teams to resolve issues fast and deliver on time.',
    ],
    stack: ['SCSS', 'Honeycomb CMS', 'Figma'],
    creature: 'Builder bees',
    accent: '#2BE47F',
  },
  {
    id: 'citadel',
    realm: 'Caravan Citadel',
    company: 'Creo360',
    role: 'Senior UI/UX Engineer',
    period: 'Jan 2025 – Jul 2025',
    about: 'Sri Lankan software company (since 2010) serving hundreds of customers globally.',
    highlights: [
      'Led end-to-end design and development of a car rental system UI, guiding the design team.',
      'Applied UX principles and standards across the product, aligned with business objectives.',
    ],
    stack: ['UI/UX', 'Design leadership', 'Frontend'],
    creature: 'Wheel-beetle',
    accent: '#9ED8FF',
  },
  {
    id: 'tower',
    realm: 'Clockwork Sky Tower',
    company: 'Techlabs',
    role: 'Senior Software Engineer',
    period: 'Jul 2025 – Present',
    about:
      'Product engineering partner delivering AI, enterprise apps, data engineering, electronics and product design.',
    highlights: [
      'Leads development of Kaya platform features in a sprint-based workflow with React.js and Tailwind CSS.',
      'Designs scalable UI components while keeping UX consistent, backed by UX research per task.',
      'Integrates backend APIs to ship complete end-to-end features.',
    ],
    stack: ['React.js', 'Tailwind CSS', 'REST APIs'],
    creature: 'Clockwork owl',
    accent: '#A3FF4F',
  },
]

export type Relic = {
  id: string
  title: string
  kingdom: KingdomId
  summary: string
  problem: string
  process: string
  result: string
  image: string
  link: string
}

// Case studies: placeholders — the owner will fill these from Behance.
export const relics: Relic[] = [
  {
    id: 'relic-1',
    title: 'Car Rental System UI',
    kingdom: 'citadel',
    summary: 'TODO',
    problem: 'TODO',
    process: 'TODO',
    result: 'TODO',
    image: '/relics/relic-1.webp',
    link: 'https://www.behance.net/robertthushid',
  },
  {
    id: 'relic-2',
    title: 'Charity Design System',
    kingdom: 'hive',
    summary: 'TODO',
    problem: 'TODO',
    process: 'TODO',
    result: 'TODO',
    image: '/relics/relic-2.webp',
    link: 'https://www.behance.net/robertthushid',
  },
  {
    id: 'relic-3',
    title: 'Kaya Platform Features',
    kingdom: 'tower',
    summary: 'TODO',
    problem: 'TODO',
    process: 'TODO',
    result: 'TODO',
    image: '/relics/relic-3.webp',
    link: 'https://www.behance.net/robertthushid',
  },
]
