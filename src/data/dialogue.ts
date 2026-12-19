// What Lumen, the Wanderer, says. Kept here so wording changes never touch components.
export const campDialogue = [
  "Ah, a new traveller! I'm Lumen. I guide visitors through Thushidan's realm.",
  'He has spent six years turning ideas into interfaces people love to use.',
  'Where shall we wander first?',
] as const

// Lumen's hints in the mini-dock, one set per realm.
export const realmHints = {
  forge: [
    'Welcome to the Arcane Forge. Every star in this sky is one of his skills.',
    'Hover, tap or tab to a star: its light runs to the kingdoms where he used it.',
    'Drop the three ingredients into the cauldron to brew something real. It earns a rune shard.',
    'Light the WAVE lantern to see the accessibility checks behind this very page.',
  ],
  road: [
    'The Kingdom Road is still being paved.',
    'Until it opens, the plain CV lists every role, highlight and stack.',
  ],
  vault: [
    'The Relic Vault is still being filled.',
    'His case studies are on Behance in the meantime. The Owl Post has the link.',
  ],
  post: [
    'The owls are still being trained.',
    'You can already reach him by email, LinkedIn or Behance from the plain CV.',
  ],
} as const
