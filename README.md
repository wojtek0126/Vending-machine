# FieldKit — Virtual Smart Vending Machine

FieldKit is a QA portfolio simulation of an industrial vending machine for workplace supplies. It uses seeded identities and simulated device state; it does not connect to real employees, inventory systems, payment services, or hardware.

## Project objectives

The project is intended to demonstrate testable vending workflows, inventory and employee business rules, simulated device communication, failure injection, fleet software releases, and observable transaction history. The implementation is being delivered in milestones; the current milestone provides the application foundation and core vending experience.

## Architecture

- `src/domain/` contains typed business models and pure vending transaction rules.
- `src/data/` contains deterministic seed fixtures and the browser LocalStorage adapter.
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

The quality workflow runs type checks, unit tests, a Pages build, and the available Cypress regression on pull requests, pushes to `main`, and manual invocation. It uploads evidence even when checks fail. On a successful push to `main` only, it publishes the built artifact to Pages. Recorded videos are downloadable from a real workflow run's `qa-evidence-*` artifact; no demo video is available until a Cypress run actually succeeds. The QA Laboratory view links to evidence but does not import live results.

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

The configured Pages address is [wojtek0126.github.io/Vending-machine/](https://wojtek0126.github.io/Vending-machine/); availability has not yet been verified. GitHub Pages must use GitHub Actions as its source and the quality workflow must first complete successfully on `main`. The repository default branch currently differs from `main`; repository administrators may need to update the default branch and Pages environment settings for their preferred workflow.
