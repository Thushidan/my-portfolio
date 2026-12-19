// Eight original rune glyphs, one per core skill: simple lines and circles on a
// 24×24 grid. Shared by the SVG <RuneGlyph> and the runes carved on the 3D portal.
// (Circles are written as two arcs so every rune is a single path.)
export const RUNE_PATHS = {
  // React JS
  weave:
    'M12 9.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5M12 3v6.5M12 14.5V21M4.5 7.5l5.4 3.2M14.1 13.3l5.4 3.2M4.5 16.5l5.4-3.2M14.1 10.7l5.4-3.2',
  spark: 'M13 2 6 13h5l-1 9 8-12h-5l1-8z', // JavaScript
  tide: 'M3 9c3-3 6-3 9 0s6 3 9 0M3 15c3-3 6-3 9 0s6 3 9 0', // Tailwind CSS
  coil: 'M12 21a9 9 0 1 1 9-9M12 17a5 5 0 1 1 5-5M12 13a1 1 0 1 1 1-1', // Sass
  sight: 'M12 3l8 9-8 9-8-9zM12 10a2 2 0 1 0 0 4a2 2 0 1 0 0-4', // UX research
  frame: 'M7 3v18M17 3v18M3 7h18M3 17h18', // UI design
  vault: 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5', // Databases
  branch: 'M7 3v18M7 8c0 4 10 2 10 8M17 16a2 2 0 1 0 0 4a2 2 0 1 0 0-4', // Git
} as const

export type RuneName = keyof typeof RUNE_PATHS

// The order the runes light up around the portal arch.
export const RUNE_ORDER: RuneName[] = ['weave', 'spark', 'tide', 'coil', 'sight', 'frame', 'vault', 'branch']
