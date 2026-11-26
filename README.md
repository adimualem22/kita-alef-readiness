# הדרך לכיתה א' – מוכנות ובשלות (PWA)

Static React + Vite + Tailwind PWA for assessing, tracking and practicing first-grade readiness (Israeli MoE end-of-Gan-Hova, ages 5–6). All user-facing text is Hebrew (RTL).

- `npm install && npm run dev` – local development
- `npm run build` – production build into `dist/` (`base: './'`, so it works on GitHub Pages sub-paths and Netlify)
- Data: IndexedDB (profile, assessment runs, plan, practice logs); preferences in localStorage; full JSON backup/restore in Parent Area → Settings (the Gemini key is never exported)
- Icons: `node scripts/make-icons.mjs` regenerates `public/icons/*`
