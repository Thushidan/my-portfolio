import { jobs, skills, works } from './content'

export const SECTION_IDS = ['home', 'about', 'experience', 'work', 'skills', 'contact'] as const
export type SectionId = (typeof SECTION_IDS)[number]

type Section = {
  id: SectionId
  label: string
  /** Shown beside the nav label, like "Work (04)". */
  count?: number
  /** The giant ghost word behind the section. */
  ghost: string
  /** Where the portrait sits for this section (moved and zoomed between sections). */
  photo: { x: number; y: number; scale: number; shade: number }
}

// photo.x and photo.y move the portrait by a percentage of its width/height; keep
// each within half of (scale - 1) so no edge of the photo ever shows. shade
// darkens it (0 = as photographed, 1 = black) so the section's text stays readable.
export const sections: Record<SectionId, Section> = {
  home: { id: 'home', label: 'Home', ghost: 'Thushidan', photo: { x: 0, y: 0, scale: 1.04, shade: 0.12 } },
  about: { id: 'about', label: 'About', ghost: 'About', photo: { x: 10, y: 0, scale: 1.16, shade: 0.42 } },
  experience: {
    id: 'experience',
    label: 'Experience',
    count: jobs.length,
    ghost: 'Journey',
    photo: { x: -12, y: 2, scale: 1.24, shade: 0.62 },
  },
  work: {
    id: 'work',
    label: 'Work',
    count: works.length,
    ghost: 'Work',
    photo: { x: 4, y: -4, scale: 1.32, shade: 0.72 },
  },
  skills: {
    id: 'skills',
    label: 'Skills',
    count: skills.length,
    ghost: 'Craft',
    photo: { x: 12, y: 2, scale: 1.2, shade: 0.62 },
  },
  contact: {
    id: 'contact',
    label: 'Contact',
    ghost: 'Contact',
    photo: { x: 16, y: 6, scale: 1.45, shade: 0.3 },
  },
}

export const order = SECTION_IDS.map((id) => sections[id])

export const pad = (n: number) => String(n).padStart(2, '0')

export function sectionFromHash(hash: string): SectionId {
  const id = hash.replace(/^#/, '')
  return (SECTION_IDS as readonly string[]).includes(id) ? (id as SectionId) : 'home'
}
