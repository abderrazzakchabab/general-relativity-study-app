# General Relativity Study App

An interactive study app built on Leonard Susskind's Stanford GR Lectures — 10 deep-dive lecture modules with rendered LaTeX equations, exercises with solutions, and a certified final exam.

![Hero](client/src/assets/gr_hero.png)

## Features

- **10 Lecture Modules** — based on Susskind's Stanford GR transcripts
- **KaTeX Math Rendering** — all equations rendered server-side with the KaTeX npm package (supports `\(...\)`, `\[...\]`, `$...$`, `$$...$$`)
- **3 tabs per lecture**: Topics (deep-dive explanations + math), Equations (key results), Exercises (beginner → advanced with hints & solutions)
- **Final Exam** — 20 questions (2 per lecture), auto-scored, 70% pass threshold
- **PDF Certificate** — Canvas 2D rendered certificate on pass, downloadable as PNG
- **LinkedIn Sharing** — one-click share / Add to LinkedIn profile
- **Progress tracking** — per-lecture completion saved server-side

## Stack

| Layer | Tech |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS v3, shadcn/ui, wouter |
| Math | KaTeX (npm, fully bundled) |
| Backend | Express, Drizzle ORM, SQLite (better-sqlite3) |
| Auth | Stytch-ready (email-based session, easily wired to Stytch magic links) |
| Deploy | Static build → S3/CDN + Express API |

## Getting Started

```bash
npm install
npm run dev
```

App runs on `http://localhost:5000`.

## Build & Deploy

```bash
npm run build
NODE_ENV=production node dist/index.cjs
```

## Curriculum

| # | Lecture | Topics |
|---|---|---|
| 1 | The Equivalence Principle and Curved Spacetime | 6 |
| 2 | Tensor Analysis and the Metric | 6 |
| 3 | Covariant Derivatives and the Curvature Tensor | 6 |
| 4 | Spacetime Metrics and Geodesics in GR | 5 |
| 5 | The Schwarzschild Metric and Particle Orbits | 5 |
| 6 | Black Holes: The Horizon and Interior | 5 |
| 7 | Kruskal Coordinates and Penrose Diagrams | 5 |
| 8 | Formation of Black Holes and the Energy-Momentum Tensor | 5 |
| 9 | Einstein's Field Equations and the Energy-Momentum Tensor | 7 |
| 10 | Gravitational Waves | 7 |

## License

MIT
