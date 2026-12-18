import { Briefcase, Cpu, Mail, Rocket, TerminalSquare, UserRound } from 'lucide-react'

export const BOT_NAME = 'Nova'

export const BOOT_LINES = [
  'booting TP-OS v2026.12',
  'loading design systems',
  'compiling React interfaces',
  'calibrating emerald photons',
  `waking up ${BOT_NAME}`,
]

export const INTRO_GREETING = `Hi, I'm ${BOT_NAME}, your guide to Thushidan's portfolio. Want a quick tour? It takes about a minute.`

export const MENU_TEXT = "Hi again! Where would you like to go? Pick a section and I'll walk you through it."

// One stop per section. `action` is something Nova can do live in that section.
export const TOUR = [
  {
    id: 'top',
    label: 'Launch pad',
    icon: Rocket,
    text: 'Welcome aboard! Thushidan is a Senior Software Engineer at Techlabs with 6+ years of designing and building for the web. That holographic cube holds his core skills. Drag it, or let me spin it.',
    action: { label: 'Spin the cube', type: 'spin-cube' },
  },
  {
    id: 'about',
    label: 'About',
    icon: UserRound,
    text: 'Meet the human behind the pixels. Thushidan blends UX research, UI design and engineering, and holds a BSc in Computing (Hons) from Buckinghamshire New University. Hover the cards to tilt them.',
  },
  {
    id: 'skills',
    label: 'Skills',
    icon: Cpu,
    text: "His toolkit: React, JavaScript, Tailwind CSS and Sass for building, plus UX research and Figma for designing. He's currently learning Next.js and Node.js. Want me to filter the design skills?",
    action: { label: 'Show design skills', type: 'skills-filter', payload: 'design' },
  },
  {
    id: 'experience',
    label: 'Experience',
    icon: Briefcase,
    text: 'Four teams so far: e-commerce at Sana Commerce, nonprofit websites at Fat Beehive, UI/UX at Creo360 and now Kaya platform features at Techlabs. Shall I open every role for you?',
    action: { label: 'Open every role', type: 'experience-open-all' },
  },
  {
    id: 'terminal',
    label: 'Terminal',
    icon: TerminalSquare,
    text: 'Prefer the command line? This shell answers questions about Thushidan. Type a command yourself, or I can run one for you.',
    action: { label: "Run 'help' for me", type: 'terminal-run', payload: 'help' },
  },
  {
    id: 'contact',
    label: 'Contact',
    icon: Mail,
    text: "That's the full tour! If you'd like to work with Thushidan, his inbox is open. I can copy his email address for you.",
    action: { label: 'Copy his email', type: 'copy-email' },
  },
]
