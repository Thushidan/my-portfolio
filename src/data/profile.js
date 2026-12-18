import { Code2, Database, Gauge, GitBranch, Palette, PenTool, Workflow } from 'lucide-react'

export const profile = {
  name: 'Thushidan Pathmanathan',
  firstName: 'Thushidan',
  lastName: 'Pathmanathan',
  role: 'Senior Software Engineer',
  company: 'Techlabs',
  email: 'robertthushidan@gmail.com',
  education: {
    degree: 'BSc in Computing (Hons)',
    school: 'Buckinghamshire New University',
  },
  summary:
    "I'm an IT professional with over 6 years of experience designing websites, developing software and managing databases. I pair strong technical expertise with the interpersonal skills to collaborate well with diverse clients and teams.",
  summaryMore:
    "I'm driven by challenges and always looking to grow and refine my skill set. My passion is using technology to create meaningful solutions that add value to people and organizations.",
  socials: [
    {
      label: 'LinkedIn',
      handle: 'thushidan-pathmanathan',
      href: 'https://www.linkedin.com/in/thushidan-pathmanathan/',
    },
    { label: 'Behance', handle: 'robertthushid', href: 'https://www.behance.net/robertthushid' },
    { label: 'GitHub', handle: 'Thushidan', href: 'https://github.com/Thushidan' },
  ],
}

export const skillFilters = [
  { id: 'all', label: 'All' },
  { id: 'engineering', label: 'Engineering' },
  { id: 'design', label: 'Design' },
  { id: 'tooling', label: 'Tooling' },
  { id: 'process', label: 'Process' },
]

export const skillGroups = [
  {
    id: 'dev',
    title: 'Development',
    icon: Code2,
    category: 'engineering',
    items: ['React JS', 'JavaScript', 'Tailwind CSS', 'Sass', 'jQuery'],
    learning: ['Next.js', 'Node.js'],
  },
  {
    id: 'design',
    title: 'Design R&D',
    icon: PenTool,
    category: 'design',
    items: ['UX research & development', 'UX audits & metrics', 'UI design & implementation'],
  },
  {
    id: 'db',
    title: 'Database',
    icon: Database,
    category: 'engineering',
    items: ['MySQL', 'Firebase'],
  },
  {
    id: 'tools',
    title: 'Design tools',
    icon: Palette,
    category: 'design',
    items: ['Figma', 'Google Stitch'],
  },
  {
    id: 'git',
    title: 'Source control',
    icon: GitBranch,
    category: 'tooling',
    items: ['Git', 'GitHub'],
  },
  {
    id: 'perf',
    title: 'Performance & accessibility',
    icon: Gauge,
    category: 'tooling',
    items: ['GTmetrix', 'WAVE'],
  },
  {
    id: 'method',
    title: 'Methodologies',
    icon: Workflow,
    category: 'process',
    items: ['Agile Scrum', 'Waterfall'],
  },
]

export const experience = [
  {
    role: 'Senior Software Engineer',
    company: 'Techlabs',
    period: 'Jul 2025 – Present',
    short: '2025–now',
    current: true,
    about:
      'A trusted product engineering partner delivering cutting-edge solutions in AI, enterprise applications, data engineering, electronics and product design.',
    points: [
      'Lead the development of Kaya platform features in a sprint-based workflow, using React.js and Tailwind CSS to build scalable, efficient UI.',
      'Design scalable UI components that keep the UX consistent, backed by research into UX principles for user-centered decisions on every task.',
      'Integrate backend APIs into the frontend to deliver complete, end-to-end features.',
    ],
    tags: ['React.js', 'Tailwind CSS', 'API integration', 'UX research'],
  },
  {
    role: 'Senior UI/UX Engineer',
    company: 'Creo360',
    period: 'Jan 2025 – Jul 2025',
    short: '2025',
    about:
      'Started as a tech startup in 2010 and grew into a major software development business in Sri Lanka, serving hundreds of customers worldwide.',
    points: [
      "Led the end-to-end design and development of a car rental system's UI, guiding the design team to deliver scalable, high-quality, production-ready interfaces.",
      'Ensured UX principles and standards were applied consistently across the product, aligning design decisions with business objectives.',
    ],
    tags: ['UI/UX', 'Design leadership', 'UX standards'],
  },
  {
    role: 'Front End Developer',
    company: 'Fat Beehive (UK)',
    period: 'Jan 2024 – Jan 2025',
    short: '2024',
    about:
      'The digital agency for nonprofits, helping charities, NGOs and other nonprofits elevate their websites, branding and digital services.',
    points: [
      'Developed and maintained websites on the custom Honeycomb CMS (v1 and v2), delivering scalable, high-performance, user-friendly experiences.',
      'Led the development of an internal SCSS design system used across multiple charity websites, keeping them consistent and pixel-perfect with the Figma designs.',
      'Worked closely with cross-functional teams to manage daily tasks and resolve issues promptly for timely, high-quality delivery.',
    ],
    tags: ['Honeycomb CMS', 'SCSS', 'Design systems', 'Figma'],
  },
  {
    role: 'Junior Frontend Software Engineer',
    company: 'Sana Commerce Sri Lanka',
    period: 'Sep 2021 – Jan 2024',
    short: '2021–2024',
    about:
      'An ERP-integrated e-commerce platform that helps manufacturers, distributors and wholesalers succeed.',
    points: [
      'Collaborated closely with the team to deliver daily tasks efficiently using CSS, SCSS and JavaScript.',
      'Designed and developed scalable multi-store platform templates on Sana CMS, tailored for starter-site customers.',
    ],
    tags: ['CSS', 'SCSS', 'JavaScript', 'Sana CMS'],
  },
]
