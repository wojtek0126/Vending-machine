# FieldKit — Virtual Smart Vending Machine

FieldKit is a QA portfolio simulation of an industrial vending machine for workplace supplies. It uses seeded identities and simulated device state; it does not connect to real employees, inventory systems, payment services, or hardware.

**Live app:** https://wojtek0126.github.io/Vending-machine/

## Project objectives

The project demonstrates testable vending workflows, inventory and employee rules, simulated device communication, deterministic failure injection, and observable transaction history. Simulated software releases are not implemented.

## Architecture

- `src/domain/` contains typed business models and pure vending transaction rules.
- `src/data/` contains deterministic seed fixtures and the browser LocalStorage adapter.
- `src/api/` contains the in-process simulated API, fleet operations, faults, reconciliation and audit events.
- `src/ui/` contains the React presentation layer.
- `vite.config.ts` configures the Vite development/build pipeline and GitHub Pages base path.

The device model is separated from presentation and persistence. A future backend/device adapter can replace the LocalStorage adapter without coupling the dispensing rules to React components.

```text
React UI -> domain transaction rules -> simulated device state
            |                          |
            +------ LocalStorage ------+
Cypress -> browser UI / LocalStorage     Vitest -> domain rules
GitHub Actions -> checks + evidence -> GitHub Pages (main only)
```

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

## QA laboratory

The [risk-based strategy](docs/qa/TEST_STRATEGY.md), [risk register](docs/qa/RISK_REGISTER.md), [test cases](docs/qa/TEST_CASES.md), [traceability](docs/qa/REQUIREMENTS_TRACEABILITY.md), [known issues](docs/qa/KNOWN_ISSUES.md), and [actual execution results](docs/qa/TEST_RESULTS.md) separate implemented coverage from planned scenarios. CI and automated tests assist human QA review; they do not replace exploratory testing or release decisions.

```sh
npm ci
npm run typecheck
npm test
npm run test:e2e:smoke:local
npm run test:e2e:local
```

Cypress specs are organized by business domain in `cypress/e2e`, with shared commands and workflow helpers in `cypress/support`. Each test initializes a clone of the application's seeded fixture before loading the page. Cypress requires its desktop binary and OS dependencies; `CYPRESS_INSTALL_BINARY=0` permits type-checking only, not running tests. JUnit and HTML results go to `cypress/reports`, failure screenshots to `cypress/screenshots`, and recordings to `cypress/videos`.

### Cypress coverage and scope

The Cypress suite contains **6 end-to-end scenarios across 3 specs**:

| Area | Scenarios |
| --- | --- |
| Smoke (2) | Load the machine, display nine slots and select an employee; dispense an authorized item and record one inventory movement and correlation ID. |
| Inventory (2) | Block dispensing from an empty slot; display low stock at the configured threshold. |
| Employee permissions (2) | Reject an unauthorized product request without reducing stock; reject an inactive employee without reducing stock. |

These six scenarios passed in [GitHub Actions run 47366926313](https://github.com/wojtek0126/Vending-machine/actions/runs/47366926313) on 2026-12-04. This is the size and result of the current Cypress suite, **not** a percentage of all requirements or code covered. Daily/monthly limits, duplicate completion and selected simulated-device faults are covered separately by Vitest; administration, fleet synchronization, fault injection, reconciliation and release workflows are not covered by the Cypress suite. Real hardware and external services are not tested.

The quality workflow runs type checks, unit tests, a Pages build, and the Cypress regression on pull requests, pushes to `main`, and manual invocation. It uploads evidence even when checks fail. On a successful push to `main` only, it publishes the built artifact to Pages. Recorded videos are downloadable from a real workflow run's `qa-evidence-*` artifact. The QA Laboratory view links to evidence but does not import live results.

The [optional AI-assisted QA protocol](qa-agent/README.md) provides Claude Code instructions, prompts, synthetic examples and an evaluation rubric. It is not an implemented autonomous agent, and no Claude Code run or evaluation has been performed. Human QA reviews all findings and release decisions. See the [portfolio case study](docs/qa/PORTFOLIO_CASE_STUDY.md).

## Demonstration identities

| Employee ID | Name | Role | Example access |
| --- | --- | --- | --- |
| EMP-1001 | Alex Morgan | Operator | PPE only |
| EMP-1002 | Sam Rivera | Technician | PPE, tools, batteries |
| EMP-1003 | Jordan Lee | Supervisor | All seeded products |

These are simulated identities, not authentication accounts.

## Current business rules

- A dispense request requires an active employee, an online device, a stocked slot, and product permission.
- Daily and monthly allocation limits are checked per employee across all products. Processing transactions reserve an allowance, as do completed and physically dispensed transactions awaiting reconciliation.
- Rejected requests do not change inventory.
- A successful simulated dispense decrements the selected device slot once and records a corresponding inventory movement. Central inventory remains unchanged until synchronization.
- A lost confirmation, sensor failure, connection loss, or restart during the simulated dispense records physical delivery and moves the transaction to `Awaiting reconciliation`. Confirming it never dispenses another item.
- Allocation limits include physically delivered transactions awaiting reconciliation. Resetting allocation counters is logged.
- Transaction IDs and correlation IDs use predictable sequences for repeatable test setup.

## Simulated device communication

The in-process simulated API operates on five independent seeded devices with separate local and central slot snapshots. Dispensing enters `Processing`, then finishes after a deterministic presentation delay. Device inventory, transactions, faults and audit logs are persisted in LocalStorage. Synchronization explicitly copies device inventory to central state; failures leave discrepancies visible. The device model does not implement a real HTTP server, backend, database, hardware protocol, or network service.

The administration panel supports selecting devices and changing simulated status; comparing and synchronizing inventory; refilling, adjusting and reassigning empty slots; creating/editing products and employees; configuring permissions and allocation limits; reconciling confirmed physical delivery; and viewing/filtering/exporting transactions and logs. These are demo controls, not production authentication.

## Fault injection

Faults are selected per device and can be one-time (consumed when triggered) or persistent. Supported scenarios are offline, lost connection, empty slot, motor malfunction, jam, sensor failure, delayed response, HTTP 500/503, duplicate completion, lost confirmation, synchronization failure, invalid response, restart, and incompatible software. The simulator uses a fixed priority when multiple faults apply at the same stage. Faults affect simulated state only; no real HTTP responses or hardware events are generated. A visible indicator and audit entries expose active and triggered faults.

## Known limitations

- Simulated release management, actual remote APIs, and real hardware are not implemented.
- Allocation counters are derived from locally stored processing, completed and physically dispensed transactions awaiting reconciliation; they are not secure authorization.
- LocalStorage is browser-local demonstration persistence; it is not a shared or durable database.
- A browser reload during the in-flight animation can leave a transaction in `Processing`. It remains visible in pending transactions and is not automatically retried; recovery for that case is not implemented.
- Concurrent browser tabs are not coordinated; do not use them to simulate concurrent devices or production-grade exactly-once processing.
- Synchronization is a manual device-to-central snapshot, not a conflict-resolution protocol. Slot reassignment requires emptying the device slot first.

## Verification

Run `npm test` for deterministic domain and simulated API tests and `npm run build` for TypeScript and the production bundle. The simulator is intended for future browser automation; it is not a substitute for testing real integrations.

## GitHub Pages deployment

The Vite configuration uses `/Vending-machine/` when `GITHUB_PAGES=true`. Build the static site with:

```sh
GITHUB_PAGES=true npm run build
```

Publish the generated `dist/` directory using a GitHub Actions Pages workflow or the repository's configured Pages deployment source.

GitHub Pages uses GitHub Actions as its source; the quality workflow must complete successfully on `main` before deployment. The repository default branch currently differs from `main`; repository administrators may need to update the default branch for their preferred workflow.
