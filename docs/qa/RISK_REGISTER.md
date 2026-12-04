# Risk register

| ID | Risk | Priority | Current evidence / mitigation |
| --- | --- | --- | --- |
| R1 | Duplicate or negative stock on retries | P0 | `completeDispense` guards repeat completion and stock availability; unit tests exercise both. Duplicate independent requests are not deduplicated. |
| R2 | Unauthorized issue or exceeded allocations | P0 | Domain validates permission and aggregate limits; unit and Cypress tests cover available paths. Timezone/reset semantics require clarification. |
| R3 | Interrupted dispense left unresolved | P1 | `App.tsx` schedules completion in a browser timer; reload loses it. No reconciliation workflow. |
| R4 | Misleading status or result | P1 | UI displays `DEVICE ONLINE` unconditionally and shows success after the timer even if completion returns failure. Code-inspection findings require reproduction. |
| R5 | Device/central inventory divergence | P1 | Central inventory and synchronization do not exist; not testable. |
| R6 | Unobservable simulated hardware failures | P1 | Fault injection, device restart and logs are not implemented. |
| R7 | Unsafe rollout or incomplete evidence | P1 | Release gates and pilot do not exist; CI results must not be presented as simulated release approval. |
| R8 | Browser data corruption or loss | P1 | LocalStorage is the only persistence; invalid JSON is not handled. No real multi-user guarantees. |
