# Risk-based test strategy

## Context and scope

Audit baseline: `main` at `cbeb475`; React/Vite, one simulated device and browser LocalStorage. There is no backend, real actuator, central inventory, release service, or hardware communication. Selectors available: `employee-select`, `slot-{id}`, `dispense-button`, `dispense-result`, `transaction-{id}`, `reset-demo`.

## Priorities

1. **P0:** successful dispense decrements once; rejected/empty requests never decrement or go negative; employee access and allocation caps.
2. **P1:** persistence, recovery after interruption, observable device health, transaction/correlation traceability, stock threshold boundary, responsive accessibility.
3. **P2:** administration, multi-device synchronization, deterministic faults and release gates, once implemented.

Use Vitest for pure domain rules and transition/boundary cases. Use Cypress for React/LocalStorage integration: deterministic seeded state before page load, user actions, visible results and persisted movements. Future tests must exercise simulated communication boundaries independently of real hardware. Manual exploratory testing covers keyboard, mobile, interruption and confusing/incomplete states.

## Entry and exit

Entry: requirements reviewed, lockfile installed, deterministic fixture and reachable local server. Exit: mandatory build/type/unit/E2E checks pass; review high-risk defects, skipped coverage and requirements ambiguities. A green subset is not evidence that planned features work. No test silently skips an unimplemented feature.

## Ambiguities for product owner

- Are daily/monthly caps per employee overall, per product, or configurable per product? Current code uses totals across products.
- Which timezone and reset policy applies to allocations, and should pending or reconciled transactions consume an allowance?
- What should happen to an interrupted transaction after restart and how is physical delivery confirmed?
- Is an empty-slot attempt supposed to create a rejected transaction, or should the UI block it before submission?
- What is the definitive source of truth during offline operation and reconciliation?

## Milestones

1. Audit, risk register, traceability and executable baseline.
2. Cypress smoke and existing-domain regression, reports and CI; distinguish unavailable scenarios.
3. Expand to new hardware/fleet/admin/release capabilities only after implementation and agreed acceptance criteria.
4. Human-reviewed AI QA assistance and evaluation, followed by an evidence-labelled dashboard.
