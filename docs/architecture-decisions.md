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

**Consequences:** Lost confirmation after simulated physical delivery is marked awaiting reconciliation and can be confirmed without redispensing. Browser reload during processing remains unresolved and visible.

## ADR 004 — Device-local and central snapshots

**Decision:** Model five devices in LocalStorage, each with a separate physical slot snapshot, central slot snapshot, fault configuration, and connectivity state. The in-process simulated API owns operations and records audit events.

**Reasoning:** Test device-specific failure and synchronization behavior deterministically without real hardware or external services.

**Consequences:** Synchronization explicitly copies device state to central. There is no distributed conflict resolution, network protocol, multi-tab locking, or production authentication. One-time faults are consumed only when their stage is reached.
