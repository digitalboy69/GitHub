# PLAN: Full UI Redesign of GitPilot

**Goal:** Make GitPilot feel cohesive and inviting.
**Status:** in progress – calm + glass design system applied

## Checklist
- [x] 1. Direction locked (calm professional + soft glass)
- [x] 2. Design system (variables + glass)
- [x] 3. Shell + navigation polish
- [~] 4. Key screens (dash, repos, repo, automate checked; hub/vars/codespaces next)
- [ ] 5. Cleanup
- [ ] 6. Final polish

## Log
- 2026-12-15 design system live
- 2026-12-18 fixed header (app-shell.css broken rule), added ui2.css: flat dock, content spacing, Automate empty state, desktop width, focus + reduced motion

## Notes
- Root cause of broken UI: ~40 stacked override sheets + MutationObserver patches. Step 5 (Cleanup) should merge them into one system.
