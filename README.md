# Thushidan Pathmanathan · Portfolio

Personal portfolio site, live at **https://thushidan.github.io/my-portfolio/**.

Built with React + Vite, Tailwind CSS v4, Framer Motion and Lucide icons.

## Run it locally

```bash
npm install
npm run dev
```

Then open http://localhost:5173/my-portfolio/.

## Edit the content

All text (profile, skills, experience, links) lives in [`src/data/profile.js`](src/data/profile.js). Each section of the page is a component in [`src/components/`](src/components/).

## Deploy

Every push to `main` builds the site and publishes it to GitHub Pages through [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).
