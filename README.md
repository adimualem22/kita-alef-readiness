# הדרך לכיתה א' – מוכנות ובשלות (PWA)

Static React + Vite + Tailwind PWA for assessing, tracking and practicing first-grade readiness (Israeli MoE end-of-Gan-Hova, ages 5–6). All user-facing text is Hebrew (RTL).

- `npm install && npm run dev` – local development
- `npm run build` – production build into `dist/` (`base: './'`, so it works on GitHub Pages sub-paths and Netlify)
- Data: IndexedDB (profile, assessment runs, plan, practice logs); preferences in localStorage; full JSON backup/restore in Parent Area → Settings (the Gemini key is never exported)
- Icons: `node scripts/make-icons.mjs` regenerates `public/icons/*`
- "מדברים בקול" (המשימות שלי → top card): the child says their name, counts 1–10, and names a number and a color. Uses the browser's Hebrew speech recognition (`he-IL`, Chrome on Android, needs internet and microphone permission); lenient matching lives in `src/utils/speechMatch.js`. A wrong answer gets a gentle, specific hint and another try; a parent can confirm by ear, and without recognition the stage runs in parent-listens mode.
