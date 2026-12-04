# Architecture decisions

## ADR 001 — Browser-only demonstration baseline

**Decision:** Use React, TypeScript, Vite, and browser LocalStorage for the first runnable milestone.

**Reasoning:** This matches the portfolio's no-paid-service constraint, supports static hosting, and keeps test setup small. Persistence and domain logic are separated so future adapters can replace LocalStorage and simulated devices.

**Consequences:** State is local to one browser profile and is not secure or shared. The current workflow is a simulation, not production authentication or hardware integration.

## ADR 002 — Typed domain state and deterministic fixtures

**Decision:** Define employee, product, slot, device, transaction, and inventory-movement types separately from UI components. Seed predictable IDs, inventory, and employee permissions.

**Reasoning:** Stable fixtures and pure business-rule functions support repeatable manual and future automated tests.

**Consequences:** New workflows should extend domain types and business rules before adding UI state. Random values must not be used for test-relevant transitions or identifiers.

## ADR 003 — Inventory changes on successful confirmation

**Decision:** Record a dispense request as processing, then decrement inventory only when the simulated completion is confirmed. Completion is idempotent for a transaction that has already applied inventory.

**Reasoning:** Rejections and uncertain confirmations must not silently change stock or trigger duplicate dispensing.

**Consequences:** In-flight transaction recovery and reconciliation across reloads will be addressed with the device/fault simulation milestones.
