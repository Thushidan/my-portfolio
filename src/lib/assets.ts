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
