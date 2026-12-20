# Thushidan Pathmanathan — Portfolio

A one-page portfolio that never scrolls: each section swaps in place behind an ember curtain, with motion by Framer Motion.

Live at https://thushidan.github.io/my-portfolio/

## Stack

React 19, Vite, TypeScript, Tailwind CSS v4, Framer Motion and Lucide icons.

## Develop

```bash
npm install
npm run dev        # http://localhost:5173/my-portfolio/
npm run build      # type-check and build into dist/
npm run lint
```

Content (roles, projects, skills) lives in `src/data/content.ts`, and the sections in `src/data/sections.ts`. Pushing to `main` deploys to GitHub Pages through `.github/workflows/deploy.yml`.
