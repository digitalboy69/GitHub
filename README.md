<div align="center">

<img src="app/assets/banner.svg" alt="GitPilot, GitHub Command Center" width="100%">

<br>

[![Vercel Deploy](https://github.com/digitalboy69/GitHub/actions/workflows/vercel-deploy.yml/badge.svg)](https://github.com/digitalboy69/GitHub/actions/workflows/vercel-deploy.yml)
![HTML](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS3-1572B6?logo=css&logoColor=white)
![JavaScript](https://img.shields.io/badge/Vanilla_JS-F7DF1E?logo=javascript&logoColor=black)
![No build](https://img.shields.io/badge/build_step-none-2DD4BF)
![Mobile first](https://img.shields.io/badge/mobile-first-7C5CFC)

**Browse, edit, push and automate your repositories from a phone browser. No app server.**

[Features](#-features) · [Quick start](#-quick-start) · [Safety Guard](#️-safety-guard) · [Automate](#-automate) · [Structure](#️-project-structure) · [Security](#-security)

</div>

---

## ✨ Features

<table>
<tr>
<td width="50%" valign="top">

### 📊 Dashboard
Repository metrics, language breakdown and recently pushed projects.

### 📦 Repositories
Search, filter, create, star and archive. Edit files, view the file tree and download a ZIP.

### ⚡ Smart push
Queue files or paste code, then push to the branch you choose, with undo for the last push.

### ⇩ Clone from URL
Copy, fork, download or browse a public repository.

</td>
<td width="50%" valign="top">

### 🔀 Collaboration
Branches, comparisons, commits, issues, pull requests and releases.

### ▶️ Actions control
Run, rerun, cancel and inspect workflows, jobs and steps.

### 🧪 Automate
Run your own JavaScript with a timed, filterable log.

### 🎨 Comfort
Dark and light themes, smooth motion, reduced-motion support, multiple profiles and notifications.

</td>
</tr>
</table>

## 🚀 Quick start

1. Open your **Vercel production domain** (not a one-off deployment link).
2. [Create a GitHub token](https://github.com/settings/tokens) with only the access you need.
3. Add a profile, paste the token and connect.
4. Use **Add to Home screen** for one-tap access.

### 🔑 Token permissions

| You want to | Fine-grained permission |
|---|---|
| Browse and read files | Contents: read |
| Edit, push, manage branches and releases | Contents: read and write |
| Manage issues | Issues: read and write |
| Manage pull requests | Pull requests: read and write |
| Control workflow runs | Actions: read and write |
| Change workflow files | Workflows: read and write |

> [!NOTE]
> Notifications need a **classic** token. Creating new repositories is simplest with a classic token that has the `repo` scope.

## 🛡️ Safety Guard

On by default, it checks a push before anything is written.

```mermaid
flowchart LR
  A([📁 Queue files]) --> B{🛡️ Safety check}
  B -->|Only new files, low risk| C([✅ Push])
  B -->|Needs a decision| D{You choose}
  D --> E([🌿 New safe branch])
  D --> F([➕ New files only])
  D --> G([♻️ Replace with backup])
  D --> H([✋ Cancel])
```

It also flags files that look like secrets, such as `.env` files and private keys.

## ⇩ Cloning a public repo

Tap **Clone from URL** and paste `https://github.com/owner/repo`.

| Mode | Result |
|---|---|
| Copy | New repo in your account, one commit, up to 1,500 files or 60 MB |
| Fork | Linked copy with history |
| ZIP | Download to your device |
| Browse | Open without copying |

Workflow files are skipped in copies unless you opt in. Check the original licence before republishing.

## 🧪 Automate

Paste a script and tap **Run**. Top-level `await` works.

```js
const repos = await gp.gh('/user/repos?per_page=100&sort=pushed');
repos.slice(0, 5).forEach((r, i) => {
  gp.log(r.full_name);
  gp.progress(i + 1, 5);
});
gp.success('Done');
```

<details>
<summary><b>📚 All <code>gp</code> commands</b></summary>

| Command | Purpose |
|---|---|
| `gp.gh(path, {method, body})` | Call the GitHub REST API |
| `gp.user`, `gp.repo` | Current user and open repo |
| `gp.read(repo, path, branch?)` | Read a text file |
| `gp.write(repo, path, text, msg, branch?)` | Create or update a file |
| `gp.commit(repo, branch, files, msg)` | Commit several files at once |
| `gp.tree(repo, branch)` | File structure as text |
| `gp.log`, `gp.success`, `gp.warn`, `gp.error` | Write to the log |
| `gp.progress(done, total)` | Move the progress bar |
| `gp.sleep(ms)`, `gp.confirm(msg)` | Wait or ask before acting |

</details>

## 🗂️ Project structure

```text
index.html                 entry page, load order matters
app/
├── assets/                icon and banner
├── css/
│   ├── base/              variables, reset, typography
│   ├── layout/            sidebar and header
│   ├── components/        buttons, cards, tabs, dialogs
│   ├── pages/             connect, push, automate, actions
│   ├── aurora.css         visual theme and animation
│   └── responsive.css     screen sizes
└── js/
    ├── core/              state, API, router
    ├── ui/                shell, dialogs, toasts, motion
    ├── features/          one area per file or folder
    │   ├── push/
    │   └── repos/
    └── boot.js            starts the app, loads last
```

## 💻 Run locally

```bash
git clone https://github.com/digitalboy69/GitHub.git
cd GitHub
python3 -m http.server 8000
```

Open `http://localhost:8000`.

## 🌍 Deployment

```mermaid
flowchart LR
  P([Push to main]) --> A([GitHub Actions]) --> V([Vercel]) --> L([🌐 Production domain])
```

The workflow needs the `VERCEL_TOKEN`, `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID` repository secrets. Pull requests from this repository get preview deployments.

## 🔐 Security

> [!WARNING]
> Tokens are stored in your browser’s `localStorage`. Use a trusted device, minimal permissions and an expiry date. Automate scripts get your token’s full access, so run only code you trust.

- GitHub API requests go directly from your browser to `api.github.com`.
- Delete a profile to remove its saved token, and revoke leaked tokens on GitHub.

## 🩺 Troubleshooting

| Problem | Try |
|---|---|
| Profile disappears | Use the same production domain, avoid private tabs and site-data cleaners |
| Paste button blocked | Long-press the editor and choose Paste |
| “Forbidden” message | Check token permissions or rate limits |
| Workflow will not start manually | Add a `workflow_dispatch` trigger |

---

<div align="center">

**Built for flying through GitHub from anywhere** 🧭

</div>
