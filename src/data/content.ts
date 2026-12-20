// Everything the site says about Thushidan, taken from his CV.
// The phone number and the references are deliberately left out.

export const owner = {
  name: 'Thushidan Pathmanathan',
  first: 'Thushidan',
  role: 'Senior Software Engineer',
  roles: 'Senior Software Engineer · UI/UX Engineer',
  location: 'Sri Lanka',
  timeZone: 'Asia/Colombo',
  email: 'robertthushidan@gmail.com',
  links: {
    linkedin: 'https://www.linkedin.com/in/thushidan-pathmanathan/',
    behance: 'https://www.behance.net/robertthushid',
  },
  cv: 'Thushidan_Pathmanathan_CV.pdf',
  tagline: 'I design and build user-centred digital experiences that are simple, smart and impactful.',
  profile:
    'I am an IT professional with over 6 years of experience in designing websites, developing software and managing databases. Strong technical expertise and good interpersonal skills let me work well with diverse clients and teams. I am driven by challenges, always looking to grow and refine my craft, and passionate about using technology to create meaningful solutions that add value to people and organisations.',
  statement: 'Six years turning ideas into interfaces people enjoy using.',
  education: {
    degree: 'BSc (Hons) in Computing',
    school: 'Buckinghamshire New University',
  },
}

export type Job = {
  id: string
  company: string
  role: string
  period: string
  about: string
  highlights: string[]
  stack: string[]
}

// Most recent first.
export const jobs: Job[] = [
  {
    id: 'techlabs',
    company: 'Techlabs',
    role: 'Senior Software Engineer',
    period: 'Jul 2025 — Present',
    about:
      'A trusted product engineering partner delivering cutting-edge solutions in AI, enterprise applications, data engineering, electronics and product design.',
    highlights: [
      'Leading the development of Kaya platform features within a sprint-based workflow, using React.js and Tailwind CSS to build scalable, efficient UI.',
      'Designing scalable UI components while keeping UX consistent, with research on UX principles behind every user-centred decision.',
      'Integrating backend APIs into the frontend to deliver complete end-to-end features.',
    ],
    stack: ['React.js', 'Tailwind CSS', 'REST APIs', 'UX research'],
  },
  {
    id: 'creo360',
    company: 'Creo360',
    role: 'Senior UI/UX Engineer',
    period: 'Jan 2025 — Jul 2025',
    about:
      'Started as a promising tech startup in 2010 and grew into a major Sri Lankan software company serving hundreds of customers worldwide.',
    highlights: [
      'Led the end-to-end design and development of a car rental system UI, guiding the design team to scalable, high-quality, production-ready interfaces.',
      'Applied UX principles and standards consistently across the product, aligning design decisions with business objectives.',
    ],
    stack: ['UI/UX design', 'Design leadership', 'Figma', 'Frontend'],
  },
  {
    id: 'fatbeehive',
    company: 'Fat Beehive (UK)',
    role: 'Front End Developer',
    period: 'Jan 2024 — Jan 2025',
    about:
      'The digital agency for nonprofits: a diverse, friendly team helping charities and NGOs elevate their websites, branding and digital services.',
    highlights: [
      'Developed and maintained websites on the custom Honeycomb CMS (v1 and v2): scalable, fast and user-friendly.',
      'Led an internal SCSS design system for multiple charity websites, pixel-perfect with the Figma designs.',
      'Worked closely with cross-functional teams to resolve issues quickly and deliver on time.',
    ],
    stack: ['SCSS', 'Honeycomb CMS', 'Figma', 'Design systems'],
  },
  {
    id: 'sana',
    company: 'Sana Commerce Sri Lanka',
    role: 'Junior Frontend Software Engineer',
    period: 'Sep 2021 — Jan 2024',
    about:
      'Sana Commerce Cloud helps manufacturers, distributors and wholesalers succeed through ERP-integrated e-commerce.',
    highlights: [
      'Designed and developed scalable multi-store platform templates in Sana CMS for starter-site customers.',
      'Delivered daily tasks efficiently with CSS, SCSS and JavaScript in close collaboration with the team.',
    ],
    stack: ['CSS', 'SCSS', 'JavaScript', 'Sana CMS'],
  },
]

export type WorkKind = 'kaya' | 'rental' | 'charity' | 'store'

export type Work = {
  id: WorkKind
  title: string
  client: string
  year: string
  category: string
  summary: string
  tags: string[]
}

// Selected work, drawn from the roles above. The artwork for each is an
// illustration; real screenshots and case studies live on Behance.
export const works: Work[] = [
  {
    id: 'kaya',
    title: 'Kaya Platform',
    client: 'Techlabs',
    year: '2025',
    category: 'Product UI',
    summary:
      'Feature work on the Kaya platform, shipped sprint by sprint: scalable React components, UX research behind each task, and backend APIs wired in for complete end-to-end features.',
    tags: ['React.js', 'Tailwind CSS', 'API integration'],
  },
  {
    id: 'rental',
    title: 'Car Rental System',
    client: 'Creo360',
    year: '2025',
    category: 'UI/UX Design',
    summary:
      'The end-to-end interface of a car rental system. Led the design team from flows to production-ready screens, with UX standards applied across the whole product.',
    tags: ['UX strategy', 'Design leadership', 'Production UI'],
  },
  {
    id: 'charity',
    title: 'Charity Design System',
    client: 'Fat Beehive',
    year: '2024',
    category: 'Design System',
    summary:
      'An internal SCSS design system shared across multiple charity websites on the Honeycomb CMS, pixel-perfect to Figma and consistent from one site to the next.',
    tags: ['SCSS', 'Figma', 'Honeycomb CMS'],
  },
  {
    id: 'store',
    title: 'Multi-store Templates',
    client: 'Sana Commerce',
    year: '2021 — 2024',
    category: 'E-commerce',
    summary:
      'Scalable multi-store templates in Sana CMS for starter-site customers of an ERP-integrated e-commerce platform for manufacturers, distributors and wholesalers.',
    tags: ['Sana CMS', 'SCSS', 'JavaScript'],
  },
]

export type SkillGroup = { name: string; items: string[]; learning?: string[] }

// The seven groups from the CV.
export const skills: SkillGroup[] = [
  {
    name: 'Development',
    items: ['React JS', 'JavaScript', 'Sass', 'jQuery', 'Tailwind CSS'],
    learning: ['Next JS', 'Node JS'],
  },
  {
    name: 'Design R&D',
    items: ['UX research & development', 'UX audit & metrics', 'UI design & implementation'],
  },
  { name: 'Tools', items: ['Figma', 'Google Stitch'] },
  { name: 'Database', items: ['MySQL', 'Firebase'] },
  { name: 'Source control', items: ['Git', 'GitHub'] },
  { name: 'Performance', items: ['GTmetrix', 'WAVE'] },
  { name: 'Methodologies', items: ['Agile Scrum', 'Waterfall'] },
]

export const skillCount = skills.reduce(
  (sum, group) => sum + group.items.length + (group.learning?.length ?? 0),
  0,
)
