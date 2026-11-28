# STRUCTURE.md - every file and what it does

One line per file: ``- `path` — what it does``. `python3 brain/brain.py structure` fails if a file is missing here.
Rule: add/rename/move/delete a file => update this file in the same change. Do not read it whole: `brain.py map DIR`.

### Files
- `index.html` — the whole GitPilot app: one-page GitHub client (repos, files, push with safety guard, issues, PRs, releases, Actions, notifications, Automate scripts) running in the browser on the GitHub API
- `vercel.json` — turns off Vercel's own Git deployments so only GitHub Actions deploys
- `.vercelignore` — keeps the AI tooling and zip kit out of the public site
- `.github/workflows/vercel-deploy.yml` — GitHub Actions: pull, build and deploy to Vercel (production on `main`, preview on same-repo PRs)
- `.gitignore` — ignores `.vercel`, `node_modules` and local env files
- `README.md` — one-line project title
- `docs/AI_START_HERE.md` — short onboarding note that points AI assistants to the brain commands
- `docs/PLAN_TEMPLATE.md` — checklist template; copy to `docs/<NAME>_PLAN.md` for big work
- `app/css/base/variables.css` — split from index.html
- `app/css/base/global.css` — split from index.html
- `app/css/components/forms-buttons.css` — split from index.html
- `app/css/layout/app-shell.css` — split from index.html
- `app/css/base/typography.css` — split from index.html
- `app/css/components/cards-lists.css` — split from index.html
- `app/css/components/tabs-code.css` — split from index.html
- `app/css/components/dialog-toast.css` — split from index.html
- `app/css/components/loaders.css` — split from index.html
- `app/css/pages/connect.css` — split from index.html
- `app/css/pages/push.css` — split from index.html
- `app/css/responsive.css` — split from index.html
- `app/js/core/state.js` — split from index.html
- `app/js/ui/toast.js` — split from index.html
- `app/js/core/api.js` — split from index.html
- `app/js/ui/dialog.js` — split from index.html
- `app/js/ui/shell.js` — split from index.html
- `app/js/ui/theme.js` — split from index.html
- `app/js/features/profiles.js` — split from index.html
- `app/js/core/router.js` — split from index.html
- `app/js/features/dashboard.js` — split from index.html
- `app/js/features/repos/list.js` — split from index.html
- `app/js/features/repos/tabs.js` — split from index.html
- `app/js/features/push/queue.js` — split from index.html
- `app/js/features/repos/tree.js` — split from index.html
- `app/js/features/push/tab.js` — split from index.html
- `app/js/features/push/safety-guard.js` — split from index.html
- `app/js/features/push/push.js` — split from index.html
- `app/js/features/zip.js` — split from index.html
- `app/js/features/automate.js` — split from index.html
- `app/js/features/repos/files.js` — split from index.html
- `app/js/features/repos/branches-commits.js` — split from index.html
- `app/js/features/repos/issues.js` — split from index.html
- `app/js/features/repos/pulls.js` — split from index.html
- `app/js/features/repos/actions.js` — split from index.html
- `app/js/features/repos/releases.js` — split from index.html
- `app/js/features/notifications.js` — split from index.html
- `app/js/boot.js` — split from index.html
- `app/js/core/theme-boot.js` — split from index.html
- `app/assets/favicon.svg` — split from index.html
- `app/css/aurora.css` — visual theme and animations
- `app/js/ui/motion.js` — glow, ripple and counting effects
- `app/css/pages/automate.css` — Automate editor and log styles
- `app/css/pages/actions.css` — Actions tab styles
- `app/js/features/clone.js` — clone a public repo from its URL
- `app/assets/banner.svg` — README banner
