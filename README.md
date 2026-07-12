# IronOats 🏋️🥣

A personal cutting-phase dashboard I use daily to track calories, protein, training and weight trend. Built with React + Vite, no backend — all data lives in the browser (localStorage), so it's private by design.

## Features

- **Food log** — searchable personal food library (per-100g or per-piece), pre-loaded with my staples (Lidl products, Indian foods, whey), quick-add for estimated meals
- **Training log** — gym sessions by split (with notes for top sets / progressive overload), runs with distance, time and auto-calculated pace, daily steps, estimated calorie burn
- **Stats** — 14-day calorie and protein charts vs targets (Recharts), training burn, weekly km, automatic "read of your data" summary
- **Weight trend** — designed for 1–2 weigh-ins per week, compares last 3 vs previous 3 weigh-ins, SVG trend chart
- **Plan** — phased calorie targets that tighten only when the trend stalls

## Why

After 2.5 years of lifting without visible change, the problem wasn't training — it was untracked eating and ~100g protein/day at 82kg. This app enforces the two things that matter on a cut: a consistent moderate deficit and 150g+ protein daily.

## Run locally

```bash
npm install
npm run dev
```

## Build & deploy

```bash
npm run build   # output in dist/
```

Deploys as a static site anywhere. Easiest options:

- **Vercel / Netlify** — import the GitHub repo, done (framework preset: Vite)
- **GitHub Pages** — Settings → Pages → GitHub Actions → "Static HTML" workflow on `dist/`, or push `dist/` to a `gh-pages` branch

## Notes

- Data is stored in the browser's localStorage per device — clearing site data deletes the log
- Calorie burn estimates: running ≈ 1.0 kcal × kg × km; lifting ≈ 5.5 kcal/min; steps ≈ 0.04 kcal/step
- Not medical advice — targets are based on standard TDEE estimation (Mifflin-St Jeor)

## Tech

React 18 · Vite 5 · Recharts · localStorage · no backend, no accounts, no tracking
