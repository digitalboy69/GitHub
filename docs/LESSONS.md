# LESSONS (each cost time once). One line each; `python3 brain/brain.py audit` flags lines whose files/symbols changed or vanished.
Add with: `python3 brain/brain.py learn "what went wrong and the fix" --ref path/or/symbol`
Format: `- [date] lesson — refs: path, symbol`
- [2026-12-18] Header collapsed to 38px wide: a CSS rule lost its closing brace and the .ic selector in app-shell.css. After editing minified one-line CSS, screenshot every screen. Test with mocked GitHub API (see ui2.css) — refs: app/css/layout/app-shell.css
