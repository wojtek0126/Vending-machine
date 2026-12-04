# Portfolio case study: industrial supply simulation

## Business problem

Model controlled distribution of workplace supplies without real devices or employee data. The current implementation is a browser-local, single-device simulation, not an industrial control system.

## Risks and approach

Prioritize inventory integrity, permission enforcement and allocation limits, then interruption recovery and observability. Review requirements and source, cover pure rules with Vitest, and use Cypress to exercise the UI and LocalStorage boundary. Fleet, synchronization, simulated hardware faults and release gates are not implemented and cannot be validated.

## Findings and lessons

The documented in-flight reload limitation can leave a transaction processing indefinitely. Code inspection also identified a hard-coded online indicator and a potentially misleading success message; these observations still need reproduction. Eight domain tests passed locally, while Cypress execution was blocked by the unavailable binary download. Evidence and release decisions must distinguish these facts from untested hypotheses and planned capabilities.
