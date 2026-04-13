# General Relativity Study App

An interactive study app built on Leonard Susskind's Stanford GR Lectures — 10 deep-dive lecture modules with rendered LaTeX equations, exercises with solutions, and a certified final exam.

![Hero](client/src/assets/gr_hero.png)

## Features

- **10 Lecture Modules** — based on Susskind's Stanford GR transcripts
- **KaTeX Math Rendering** — fully bundled npm package, supports `\(...\)`, `\[...\]`, `$...$`, `$$...$$`
- **3 tabs per lecture**: Topics (deep-dive + math), Equations (key results), Exercises (beginner→advanced with hints & solutions)
- **Final Exam** — 20 questions (2 per lecture), auto-scored, 70% pass threshold
- **Certificate** — Canvas 2D, downloadable as PNG + LinkedIn sharing
- **Progress tracking** — per-lecture completion saved in D1 / SQLite

---

## Stack

| Layer | Dev / Node | Cloudflare Workers |
|---|---|---|
| Frontend | React 18 + Vite + Tailwind CSS v3 + shadcn/ui | Same (static assets) |
| API | Express 5 | **Hono** |
| Database | SQLite via `better-sqlite3` + Drizzle | **Cloudflare D1** (SQL) |
| Auth | Email session (Stytch-ready) | Same |
| Math | KaTeX (npm bundled) | Same |

---

## Local Development

```bash
npm install
npm run dev          # Express backend + Vite dev server on :5000
```

---

## Build

```bash
npm run build         # Builds both Node server + Cloudflare Worker
npm run build:node    # Node/Express only  → dist/index.cjs
npm run build:worker  # Cloudflare Worker  → dist/worker.js + dist/public/
```

---

## Deploy to Cloudflare Workers

### 1. Install Wrangler (if not already)

```bash
npm install -g wrangler
wrangler login
```

### 2. Create the D1 database

```bash
wrangler d1 create gr-study-db
```

Copy the `database_id` from the output and paste it into `wrangler.toml`:

```toml
[[d1_databases]]
binding = "DB"
database_name = "gr-study-db"
database_id = "PASTE_YOUR_ID_HERE"   # ← replace this
```

### 3. Run migrations

```bash
npm run db:migrate          # remote (production)
npm run db:migrate:local    # local dev with wrangler
```

### 4. Deploy

```bash
npm run deploy:cf
# Equivalent to: npm run build:worker && wrangler deploy
```

That's it. Wrangler will output your `*.workers.dev` URL.

### Local Cloudflare Worker dev

```bash
npm run dev:worker    # wrangler dev — uses local D1, live reload
```

---

## Deploy to Node.js / VPS

```bash
npm run build:node
NODE_ENV=production node dist/index.cjs
```

---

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

---

## License

MIT
