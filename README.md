# FieldKit — Virtual Smart Vending Machine

**[Open the live app](https://wojtek0126.github.io/Vending-machine/)**

FieldKit is a QA portfolio simulation of an industrial vending machine for workplace supplies. It uses seeded identities and simulated device state; it does not connect to real employees, inventory systems, payment services, or hardware.

## Project objectives

The project is intended to demonstrate testable vending workflows, inventory and employee business rules, simulated device communication, failure injection, fleet software releases, and observable transaction history. The implementation is being delivered in milestones; the current milestone provides the application foundation and core vending experience.

## Architecture

- `src/domain/` contains typed business models and pure vending transaction rules.
- `src/data/` contains deterministic seed fixtures and the browser LocalStorage adapter.
- `src/ui/` contains the React presentation layer.
- `vite.config.ts` configures the Vite development/build pipeline and GitHub Pages base path.

The device model is separated from presentation and persistence. A future backend/device adapter can replace the LocalStorage adapter without coupling the dispensing rules to React components.

## Requirements and decisions

- [Business requirements](docs/business-requirements.md)
- [Acceptance criteria](docs/acceptance-criteria.md)
- [Architecture decisions](docs/architecture-decisions.md)

## Installation and execution

Requirements: Node.js 20.19+ or 22.12+ and npm.

```sh
npm install
npm run dev
```

Create a production bundle with `npm run build`; preview it with `npm run preview`.

## Demonstration identities

| Employee ID | Name | Role | Example access |
| --- | --- | --- | --- |
| EMP-1001 | Alex Morgan | Operator | PPE only |
| EMP-1002 | Sam Rivera | Technician | PPE, tools, batteries |
| EMP-1003 | Jordan Lee | Supervisor | All seeded products |

These are simulated identities, not authentication accounts.

## Current business rules

- A dispense request requires an active employee, an online device, a stocked slot, and product permission.
- Daily and monthly allocation limits are checked per employee across all products against completed transactions.
- Rejected requests do not change inventory.
- A successful simulated dispense decrements the local device slot once and records a corresponding inventory movement.
- Transaction IDs and correlation IDs use predictable sequences for repeatable test setup.

## Simulated device communication

The current milestone has one seeded online device. Dispensing is a deterministic UI simulation: a request enters `Processing`, then completes after a short presentation delay. Device inventory and transactions are persisted in LocalStorage. No real hardware protocol or network service is used.

## Fault injection

Fault injection is not implemented in the current milestone. It is planned alongside the multi-device fleet and synchronization workflows.

## Known limitations

- Administration, employee editing, inventory operations, multiple devices, fault injection, system logs/export, and release management are not implemented yet.
- Allocation counters are derived from locally stored completed transactions and are not secure authorization.
- LocalStorage is browser-local demonstration persistence; it is not a shared or durable database.
- A browser reload during the short in-flight animation can leave a transaction in `Processing`; recovery/reconciliation is planned for the device/fault milestone.

## GitHub Pages deployment

The Vite configuration uses `/Vending-machine/` when `GITHUB_PAGES=true`. Build the static site with:

```sh
GITHUB_PAGES=true npm run build
```

Publish the generated `dist/` directory using a GitHub Actions Pages workflow or the repository's configured Pages deployment source.
