# Portfolio case study: industrial supply simulation

## Business problem

Model controlled distribution of workplace supplies without real devices or employee data. The current implementation is a browser-local, five-device simulation, not an industrial control system.

## Risks and approach

Prioritize inventory integrity, permission enforcement and allocation limits, then interruption recovery and observability. Review requirements and source, cover pure rules with Vitest, and use Cypress to exercise the UI and LocalStorage boundary. The fleet, synchronization and faults are simulated; release gates are not implemented.

## Findings and lessons

The documented in-flight reload limitation can leave a transaction processing indefinitely. Previously identified status/result display risks were addressed in the simulator milestone but still need broader UI regression. Cypress execution was blocked locally by the unavailable binary download. Evidence and release decisions must distinguish these facts from untested hypotheses and planned capabilities.
