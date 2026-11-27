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
