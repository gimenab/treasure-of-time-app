# Treasure Time

Web app for the Treasure Time project: complete everyday tasks, earn minutes of time for yourself,
use them and register the moment. Phase 1 scope and acceptance criteria are in the project's SOW v3.3
(portfolio repo). Data is saved only in the browser (`localStorage`).

- Stack: React + Vite + Tailwind CSS
- Tasks (CR-04): category > task > step, everything editable from "Editar mis tareas". 18 suggested tasks in 4
  default categories (Health, Home, Work, Study). Minutes are earned per task, not per step. Changes start the
  next day and never touch the minutes already earned. Data saved before CR-04 is migrated on load
- All app copy (es-AR) is in `src/copy.js`
- Published to GitHub Pages from `master` (`.github/workflows/deploy.yml`)

```
npm install
npm run dev
```

The August 2026 Expo + Firebase plan is archived in `docs/archive/` (obsolete since SOW v3.2).
