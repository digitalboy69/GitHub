# AI_GUIDE.md - read this FIRST (written for AI assistants and new people)

> Code moved from index.html into app/ (css, js, assets). Old index.html line references below are outdated.

You are working on **GitHub**. File types here: .md x8, .py x2, .yml x1, none x1, .html x1, .json x1. This file tells you where things are and how work is done here, so you do not have to explore. **Every token and every minute counts.**

## Project in 10 lines  (FILL THIS IN - the single most valuable section)
- What it is: **GitPilot - GitHub Command Center**, a mobile-first single-page web app to browse/edit/push repos, issues, PRs, releases, workflow runs, with a scriptable "Automate" tab. Runs 100% in the browser against the GitHub REST API (no backend). Owner/user: digitalboy69.
- Folders: root `index.html` = the ENTIRE app (CSS + HTML + one inline `<script>`, ~430 lines, no dependencies, no build). `.github/workflows/vercel-deploy.yml` + `vercel.json` = deploy. `brain/`, `docs/`, `.claude/`, `.githooks/`, `AI_GUIDE.md`, `STRUCTURE.md`, `symbols.idx`, `CLAUDE.md`, `AGENTS.md` = AI tooling, not part of the site.
- Run/build/test: no build, no test suite. Open `index.html` in a browser (or `python3 -m http.server 8000`) and click through. Syntax check of the inline JS: `python3 brain/brain.py check` (runs `node --check` on the extracted script).
- Deployed to Vercel by GitHub Actions on every push to `main` (preview URL on same-repo PRs). `vercel.json` disables Vercel's own git deploys. Never push: tokens/PATs, `.vercel/`, secrets of any kind. The site is static, so anything in the repo root can be public; `.vercelignore` hides the AI tooling.
- Surprises: (1) GitHub tokens live only in the user's browser `localStorage` (`gitpilot.profiles.v1`), never in the repo. (2) The whole app is one inline script, so the symbol index only sees HTML ids: find code with `grep -n "function NAME" index.html` or the Router below. (3) The Automate tab executes user-written JS with the user's token (`runS`): treat as security-sensitive. (4) File must stay lowercase `index.html` (Vercel is case-sensitive).

## 0a. WORKING METHOD - do exactly like this (the loop every AI and person follows)
1. **Plan first, in a file.** Big work gets a checklist plan in `docs/` (copy `docs/PLAN_TEMPLATE.md`). A new chat resumes from the plan: the first unchecked box is the next step. Tick it when done; add a Notes line and a log line.
2. **Be on the latest base:** `git fetch origin && git rebase origin/<main>` at the start of every task, before every commit and before every push. Never push from a stale base. Never force-push shared branches. If a push is rejected, stop and tell the owner.
3. **Research, then build.** Facts, formulas, tables, API behaviour: verify in at least two independent sources and record the links in the plan Notes. Do not invent data from memory.
4. **Definition of done for each step:** the code in its own file; a test that would fail if the feature broke; the build/syntax command passes; for UI, a screenshot at phone width that you actually LOOKED at; `STRUCTURE.md` updated; changelog line added; `python3 brain/brain.py check` passes.
5. **Wire every new feature in ALL the places it must appear** (menu/registry/router/docs/help text). List those places in section 4 so nobody forgets one.
6. **Push live after each finished backend step** (commit with attribution, rebase, push, verify with `git ls-remote`), then start the next step.
7. **Visible UI changes: show first, push after approval.** Build it, test it, send screenshots, commit locally, WAIT for the owner to say push.
8. **Decisions that belong to the owner** (tone, which events, which school/rule, pricing, wording) go in the plan under "Owner decisions pending". Do the work that does not depend on them, park the rest, say so plainly.
9. **Keep replies short:** what changed, what could not be verified, what the owner must decide. Say when you start and when a step is live.

## 0. Token-saver rules (the brain enforces most of them)
1. **Start with `python3 brain/brain.py brief "<task>"`** (~600 tokens) instead of reading this file and STRUCTURE.md whole (usually 10-50k tokens). Read one section only: `guide <section>`; one folder only: `map <DIR>`.
2. **Find by meaning:** `ctx "<task>"` -> best files, symbols, tests, lessons. **Find by name:** `find NAME`. **See a file cheaply:** `outline FILE`. **Read one symbol:** `show NAME`. Read ranges, never whole files.
3. **Before changing a symbol:** `impact NAME` (callers, importers, tests, blast radius). **After:** `tests-for FILE`, then `check --changed`.
4. **Run builds/tests through `run "<cmd>"`**: you get failures + summary only (full log is saved, grep it). Never paste a 400-line passing log into the chat.
5. Never read generated or built files (bundles, `dist/`, `build/`, minified, lockfiles).
6. Edit with exact small replacements. Do not rewrite whole files or re-paste big blocks. One build at the end, not after every edit.
7. **Terse output:** no narration ("let me check..."), no recap of what you just did, no asking permission for obvious steps, code/diff first. Final reply = what changed / what could not be verified / what the owner must decide.
8. Do not spawn sub-agents or search the web for things this file already answers. Ambiguous and cheap to redo: pick the most reasonable reading and say which; ask only for expensive or irreversible choices.
9. Whenever you add/rename/move/delete a file or add a feature, update `STRUCTURE.md` in the same change (`diff` lists new files not yet described; the pre-commit hook enforces it).
10. Something cost you time? `learn "..." --ref file`. Work unfinished? `handoff "state"`. Done? one changelog line in section 7 + `check`.

## 1. Architecture in 10 lines
- One file, `index.html`: `<style>` (CSS variables; theme = `data-t` attribute on `<html>`, saved as `gp.theme`), `<div id="app">`, one `<script>`.
- State: `S` = {token,user,repo,branch,tab,path,view}; `R` = repo list; `cache` = per-view data; `Q` = push queue; `P` = saved profiles.
- `gh(path, opts)` is the ONLY network call: fetch to `https://api.github.com` with `Authorization: Bearer <token>`. Every feature goes through it.
- Rendering = HTML template strings written with `main(html)` / `shell()`; always wrap user data in `esc()`. `err(e)` renders errors.
- Top-level views are `dash`, `repos`, `notes`, `auto`, switched by `go(view)`; the sidebar buttons come from the array in `head()`.
- Profiles (multiple PATs) in `localStorage` key `gitpilot.profiles.v1`; the "Boot" block at the end of the script auto-connects the last active profile.
- Push pipeline: queue files (`addQ`; drag-drop `drop`/`walk`; pasted text `parsePaste`) -> Safety Guard (`preflight`, `isSecret`, toggle stored as `gp.guard`) -> `doPush` -> `undoPush` can revert the last push.
- ZIP download is built in the browser (`makeZip`, `crc32`, `zipRepo`) because GitHub's zipball redirect does not work from a browser fetch.
- Automate: `runS` runs the user's script with a `gp` helper object (`gp.gh`, `gp.read`, `gp.write`, `gp.log` ...).
- Deploy: push to `main` -> GitHub Actions -> `vercel pull`, `vercel build`, `vercel deploy --prebuilt --prod`.

## 2. Router - "if the request is about X, go to Y"  (FILL IN, one row per feature/area)
| The request is about | Start in (files) | Symbols to search |
|---|---|---|
| login / token / switch account / profiles | `index.html` (~160-191) | `login`, `connect`, `addProfile`, `manageP`, `switchP`, `useProfile`, `pload`, `psave` |
| dashboard / stats / languages | `index.html` (~195) | `dash` |
| repo list / new repo / star / archive | `index.html` (~204-216) | `repos`, `newRepo`, `openRepo`, `star`, `arch` |
| upload / drag-drop / paste code / push files | `index.html` (~230-331) | `addQ`, `drop`, `walk`, `parsePaste`, `doPush` |
| push blocked / secret detected / safety guard | `index.html` (~255-278) | `preflight`, `isSecret`, `guardDialog`, `paintGuard`, `toggleGuard` |
| undo last push | `index.html` (~329-331) | `showUndo`, `undoPush` |
| download repo as ZIP | `index.html` (~336-351) | `zipRepo`, `makeZip`, `fullTree` |
| open / edit / save / delete / new file | `index.html` (~389-398) | `openFile`, `save`, `delFile`, `newFile` |
| branches / compare | `index.html` (~401-406) | `newBranch`, `delBranch`, `cmp` |
| commit details | `index.html` (~408) | `commit` |
| issues / comments | `index.html` (~409-414) | `newIssue`, `issue`, `cmt`, `edIssue` |
| pull requests / merge | `index.html` (~415-418) | `newPR`, `pr`, `mergePR` |
| workflow runs (Actions tab in the app) | `index.html` (~420) | `wf` |
| releases | `index.html` (~421-423) | `newRel`, `delRel` |
| automate / run my script | `index.html` (~372-388) | `auto`, `runS` |
| dark/light theme | `index.html` (~158-159) | `setTheme`, `toggleTheme` |
| site not deploying / CI red / wrong URL | `.github/workflows/vercel-deploy.yml`, `vercel.json`, `.vercelignore` | - |

## 3. Commands
| What | Command |
|---|---|
| Session start (rules + project + status + handoff [+ task context]) | `python3 brain/brain.py brief "task"` |
| Context for a task / find a symbol / outline / read a symbol | `ctx "task"` / `find NAME` / `outline FILE` / `show NAME` |
| Who uses it? Which tests? | `impact NAME` / `tests-for FILE` |
| Run something, see only failures | `run "<cmd>"` |
| What did I change? | `diff` (`--hunks`) |
| Everything (index, structure, secrets, build, syntax, tests; `--changed` = only relevant tests) | `check [--changed]` |
| Keep memory true | `learn "..." --ref x` / `audit` / `handoff "note"` / `structure --draft` |
| One-file inventory of the whole project | `inventory` -> `docs/ALL_FEATURES.md` |
(all start with `python3 brain/brain.py`)
| Build / test the project | No build or tests. Syntax: `check` (node --check on the inline script). Manual: open `index.html` in a browser |

## 4. Rules and gotchas (learned the hard way - add one line each time something cost you time)
- Generated files (never hand-edit): `symbols.idx` and the AUTO block at the bottom of this file (`brain.py index`).
- Places a new feature must be registered: a new top-level view needs BOTH an entry in the `head()` nav array and a function in the map inside `go()`; a new file needs a line in `STRUCTURE.md`.
- Naming / conventions: single quotes and short names (`$`, `S`, `gh`, `esc`); no frameworks, no build step, no external scripts (the page must keep working as one static file). Escape every GitHub-supplied string with `esc()`.
- Intentional: tokens are kept in `localStorage` on purpose (no backend); Automate runs arbitrary user JS on purpose (it shows a warning card); the ZIP is built client-side on purpose.
- Never commit tokens. The pre-commit hook and the app's own Safety Guard both block obvious secrets; do not disable either.

## 5. Deliver
- Push to `main` -> GitHub Actions `Vercel Deploy` (secrets `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` live in the repo's Actions secrets) -> production on Vercel. Same-repo PRs get a preview URL commented on the PR; fork PRs are skipped (no secrets).
- After a deploy: open the live URL, connect a profile, load the dashboard. Also confirm `/brain/brain.py` returns 404 (the AI tooling must not be public).
- The owner approves visible UI changes before they are pushed.

## 6. Keeping this file alive
- `python3 brain/brain.py index` rewrites the AUTO block below and `symbols.idx`. The git pre-commit hook (`python3 brain/brain.py hooks`, once per clone) does it on every commit and blocks a commit when STRUCTURE.md is stale.
- The hand-written parts change only when behaviour or workflow changes. After every task add one changelog line.

## 7. State and changelog (newest last; keep it to ~25 lines, merge old ones)
- 2026-11-27: Vercel deploy via GitHub Actions added; `Index.html` renamed to `index.html`.
- 2026-11-27: AI brain kit v2 installed; guide, router and STRUCTURE.md filled from the real code.

- 2026-12-18: header bug fixed (app-shell.css); `app/css/ui2.css` added as last layer (flat dock, spacing, Automate empty state).
- 2026-12-18: Operate-mode UI pass: dashboard order, stats strip, repos filter row (`rp-top`, `rp-filters`), ui2.css polish.
- 2026-12-18: v3 visual pass (ui2.css v3): heading font, clean surfaces, compact repo bar, empty-state copy.
- 2026-12-18: Automate v2 (`features/automate2.js`, `css/automate2.css`): wraps `auto()` after workbench/editor-check; moves `#wb-syn` into the header, adds line gutter, examples, summary.
- 2026-12-18: features/more.js (Inbox, Stars, Gists, account card; wraps `go` and `dash`), features/insights.js (`T.insights`, `T.people`). New tabs are listed in `tabs` (repos/list.js) and CHIPS (repo-bar.js).

## 8. Auto-generated map (do not edit)
<!-- AUTO:START (rewritten by `python3 brain/brain.py index`; keep this block small) -->
_2026-12-18: 132 files, 5,967 lines, 541 symbols. Biggest areas:_

| Area | Files | Lines |
|---|---:|---:|
| `app` | 100 | 2,917 |
| `brain` | 7 | 1,501 |
| `(root)` | 10 | 1,129 |
| `.github` | 3 | 238 |
| `.claude` | 3 | 91 |
| `docs` | 4 | 77 |
| `.githooks` | 1 | 8 |
| `apk` | 4 | 6 |
<!-- AUTO:END -->
