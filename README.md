# Ramadan Companion (React + Vite)

```bash
npm install
npm run dev      # then open the URL it prints
npm run build    # production build in /dist
```

Data lives in localStorage (keys: `button-N-color` for Siparah, `rc.taraweeh`, `rc.tasbeeh`,
`rc.prayers`, `rc.prayerPlace`). Siparah keeps the original keys so old progress carries over.

## Deploy
Pushing to `main` builds and publishes to GitHub Pages via `.github/workflows/deploy.yml`.
(Repo Settings -> Pages -> Source: **GitHub Actions**.)
