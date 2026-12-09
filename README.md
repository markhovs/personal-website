# Personal Website

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

My personal website — [markhovs.com](https://markhovs.com). Built with [Next.js](https://nextjs.org/), [React](https://react.dev/), [TypeScript](https://www.typescriptlang.org/), and [Tailwind CSS](https://tailwindcss.com/), statically exported and deployed to GitHub Pages.

Based on the excellent [mldangelo/personal-site](https://github.com/mldangelo/personal-site) template by [Michael D'Angelo](https://mldangelo.com).

## Tech stack

- **Next.js 16** (App Router, static export via `output: 'export'`)
- **React 19** + **TypeScript**
- **Tailwind CSS 4**
- **Vitest** (tests) · **Biome + Prettier** (lint/format)
- Deployed to **GitHub Pages** at the custom domain `markhovs.com`

## Develop

Requires Node per [`.nvmrc`](./.nvmrc) (Node 20.19+ / 22.13+ / 24+).

```bash
npm install
npm run dev          # http://localhost:3000
npm run lint         # Biome
npm run type-check   # tsc --noEmit
npm test             # Vitest
npm run build        # static export to ./out
```

## Content

Personal content lives in [`src/data/`](./src/data) (`profile.json`, resume, projects, skills, about, contact) and blog posts in [`content/writing/*.md`](./content/writing). Most updates are data edits, not component changes.

## Deploy

Pushing to `main` runs `.github/workflows/node.js.yml`. Its final job deploys to GitHub Pages only after every check passes: tests, the export verifier, size budgets, and the reflow check. `homepage` in `package.json` must match the Pages URL. The custom domain is set via [`public/CNAME`](./public/CNAME) and the repo's Settings → Pages. The GA4 id is injected from the `NEXT_PUBLIC_GA_TRACKING_ID` repository variable.

## Acknowledgements

- Template by [@mldangelo](https://github.com/mldangelo): [mldangelo/personal-site](https://github.com/mldangelo/personal-site).
- Originally based on [Future Imperfect](https://html5up.net/future-imperfect) by [@ajlkn](https://github.com/ajlkn) for [HTML5 UP](https://html5up.net).
