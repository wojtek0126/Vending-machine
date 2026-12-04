# Acceptance criteria

## Milestone 1 — Architecture and vending flow

- [x] A fresh checkout can install dependencies and build a static Vite application.
- [x] The vending view presents nine slots in a three-column grid with seeded product, category, slot, and quantity information.
- [x] A user can select one of the seeded demonstration identities and a slot.
- [x] Inactive/missing identity, offline device, unstocked slot, unauthorized product, and reached allocation limit cannot complete a dispense.
- [x] Rejected transactions are recorded and do not deduct inventory.
- [x] A confirmed simulated dispense deducts one unit and records a single inventory movement.
- [x] Daily and monthly employee limits are counted across product categories.
- [x] Transaction identifiers are predictable and transaction state survives reloads using LocalStorage.
- [x] A user can reset demo state to the deterministic seed fixtures.
- [x] The UI has keyboard-focus indicators, accessible control labels, a responsive layout, and dark/light themes.

## Planned milestones

1. Administration and inventory management, including refills, product assignment, employee editing, and stock reconciliation.
2. Five-device fleet, local/central synchronization, device health, and pending transactions.
3. Deterministic fault injection, visible logs, recoverable/lost confirmations, and CSV/JSON export.
4. Simulated release lifecycle with smoke/regression gates, pilot deployment, fleet rollout, failure handling, and rollback.
5. Cypress automation and GitHub Pages deployment workflow.
