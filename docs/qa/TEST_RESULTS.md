# Test execution evidence

## Local baseline — 2026-12-04

- Baseline under test: merged `main` commit `cbeb475` plus the QA worktree changes.
- TypeScript checks and production build: passed on Node 26.13.0.
- Expanded Vitest run: 8 passed, 0 failed; JUnit XML generated locally.
- Cypress: **not executed**. Installing Cypress 13.17.0 failed because `download.cypress.io` did not resolve; npm packages were installed with `CYPRESS_INSTALL_BINARY=0` for type-checking only. `npm run test:e2e:smoke:local` started Vite successfully but failed before tests because the Cypress executable was absent. No Cypress video or screenshot has been produced.
- GitHub Actions: **not yet executed** for this workflow. CI reports and video are artifacts only after an actual run.
- Pages deployment: **not verified**; the Pages hostname did not resolve from this environment.

Results are not evidence of hardware, fleet, administration, release, or synchronization behavior.

## Combined QA and simulator worktree — 2026-12-04

- Baseline: simulator merge `33001cc` integrated into the QA branch (before the integration commit).
- TypeScript checks and GitHub Pages production build: passed on Node 26.13.0.
- Vitest: 28 passed, 0 failed, including simulated device faults, synchronization and transaction rules.
- Cypress: not re-run; the locally installed Cypress executable remains unavailable. GitHub Actions approval and execution are still required.
- A prior simulator-branch browser walkthrough exercised lost confirmation, reconciliation and synchronization; this does not establish full UI regression coverage.
