// Files in /public, served under the site's base path (/my-portfolio/ on GitHub Pages).
const base = import.meta.env.BASE_URL

export const asset = (path: string) => `${base}${path}`

export const portrait = {
  avif: `${asset('images/hero-1024.avif')} 1024w, ${asset('images/hero-1672.avif')} 1672w`,
  webp: `${asset('images/hero-1024.webp')} 1024w, ${asset('images/hero-1672.webp')} 1672w`,
  jpg: asset('images/hero-1672.jpg'),
  width: 1672,
  height: 941,
}

export const face = {
  avif: asset('images/face-240.avif'),
  webp: asset('images/face-240.webp'),
  jpg: asset('images/face-240.jpg'),
}

// The hooded snap: the curtain photo for the move to Experience.
export const snap = {
  avif: `${asset('images/snap-1024.avif')} 1024w, ${asset('images/snap-1672.avif')} 1672w`,
  webp: `${asset('images/snap-1024.webp')} 1024w, ${asset('images/snap-1672.webp')} 1672w`,
  jpg: asset('images/snap-1672.jpg'),
  width: 1672,
  height: 941,
  /** Where the fingers snap, as a fraction of the photo's width and height. */
  point: { x: 0.688, y: 0.508 },
}

// The hooded laptop: the curtain photo for the move to Work.
export const dive = {
  avif: `${asset('images/dive-1024.avif')} 1024w, ${asset('images/dive-1672.avif')} 1672w`,
  webp: `${asset('images/dive-1024.webp')} 1024w, ${asset('images/dive-1672.webp')} 1672w`,
  jpg: asset('images/dive-1672.jpg'),
  width: 1672,
  height: 941,
  /** The laptop lid's corners (top left, top right, bottom right, bottom left), as fractions of the photo. */
  lid: [
    { x: 0.705, y: 0.557 },
    { x: 0.822, y: 0.574 },
    { x: 0.756, y: 0.864 },
    { x: 0.626, y: 0.879 },
  ],
  /** His face and his hands on the keys, where the screen's light falls. */
  face: { x: 0.52, y: 0.42 },
  keys: { x: 0.56, y: 0.86 },
}
