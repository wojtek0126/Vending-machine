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

1. Simulated release lifecycle with smoke/regression gates, pilot deployment, fleet rollout, failure handling, and rollback.
2. Recovery for a browser reload during processing and robust multi-tab concurrency.
3. Cypress automation and GitHub Pages deployment workflow.

## Device and administration milestone

- Five independent devices expose local inventory, connectivity, versions, pending transactions and synchronization timestamps.
- The administration panel can edit employees and products, refill or adjust stock, and configure empty-slot assignments and thresholds.
- Device inventory and central snapshots can be compared and manually synchronized; failed synchronization leaves discrepancies intact.
- Deterministic per-device faults are visible, individually clearable, and support one-time or persistent activation.
- Physically dispensed transactions with uncertain confirmation require manual reconciliation without an additional dispense.
- Transaction history and system logs are searchable and exportable as CSV or JSON.
