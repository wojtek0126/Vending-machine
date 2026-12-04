# Playwright automation coverage

Execution environment for the recorded local run: 2026-12-04, Node 26.13.0, installed system Chrome via `PLAYWRIGHT_EXECUTABLE_PATH`. A fresh Playwright run reported **17 passed, 0 failed**.

## Scenario catalog

| Workflow | Scenario IDs | Count | Scope |
| --- | --- | ---: | --- |
| Smoke | PW-01–PW-02 | 2 | Application and nine slots render; employee selection; successful dispense and one inventory movement |
| Inventory and synchronization | PW-03–PW-05, PW-14 | 4 | Empty slot, low-stock boundary, explicit central sync, refill movement |
| Employee permissions | PW-06, PW-15–PW-16 | 3 | Unauthorized/inactive rejection and daily allocation cap |
| Fleet and faults | PW-07–PW-10 | 4 | Five independent devices, offline rejection, lost-confirmation reconciliation, motor failure |
| Administration and audit | PW-11–PW-13, PW-17 | 4 | Employee/product creation, searchable audit/transaction data, downloadable log CSV |
| **Total** | **PW-01–PW-17** | **17** | **17/17 catalog scenarios automated; 17 passed locally** |

The 100% figure means every scenario in this intentionally bounded Playwright catalog has a spec. It is not a percentage of the overall requirements, application code, fault catalogue, or a separately measured risk-weighted requirements set.

## Explicit exclusions

- Monthly allocation through the UI; currently covered at domain level only.
- Employee/product edits, counter reset, inventory adjustment and product reassignment UI.
- Transaction CSV/JSON export and system-log JSON export.
- UI tests for jam, sensor, delayed/HTTP errors, duplicate requests, lost sync, device restart and incompatible versions. Related deterministic API behavior has selected Vitest coverage.
- Reload recovery for a `Processing` transaction; this remains a known limitation.
- Real hardware, HTTP services, authentication and distributed concurrency.
- Release promotion, pilot, deployment failure and rollback; simulated release management is not implemented.

Playwright runs in GitHub Actions using Chromium installed by `playwright install --with-deps chromium`. CI artifacts are attached to a real workflow run; local results are not live CI results.
