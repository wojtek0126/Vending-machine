# Project-specific QA instructions

- Read `docs/business-requirements.md`, `docs/acceptance-criteria.md`, and `docs/qa/` before proposing tests.
- Clearly separate observations, hypotheses and missing evidence. Cite the exact requirement, source location or execution artifact for each finding.
- Never fabricate test runs, logs, screenshots, defects, evaluations, or approval decisions.
- Simulated devices, administration, fleet synchronization and faults are not real hardware or services. Release gates are not implemented.
- Preserve test isolation and use deterministic fixtures; do not modify application behavior to make tests pass.
- Do not approve releases, access secrets, change production code or run destructive commands as a QA analysis step. Human review is required.
