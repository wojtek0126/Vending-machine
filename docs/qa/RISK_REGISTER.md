# Risk register

| ID | Risk | Priority | Current evidence / mitigation |
| --- | --- | --- | --- |
| R1 | Duplicate or negative stock on retries | P0 | `completeDispense` guards repeat completion and stock availability; unit tests exercise both. Duplicate independent requests are not deduplicated. |
| R2 | Unauthorized issue or exceeded allocations | P0 | Domain validates permission and aggregate limits; unit and Cypress tests cover available paths. Timezone/reset semantics require clarification. |
| R3 | Interrupted dispense left unresolved | P1 | Browser reload can strand a processing transaction. Lost-confirmation transactions have manual reconciliation; reload recovery remains unimplemented. |
| R4 | Misleading status or result | P1 | The UI derives status from the selected device and reports the final transaction status; negative-path UI regression is still needed. |
| R5 | Device/central inventory divergence | P1 | Separate snapshots and explicit synchronization exist; simulated sync failure leaves discrepancies visible. |
| R6 | Unobservable simulated hardware failures | P1 | Deterministic device faults and logs exist; further UI and recovery testing is needed. |
| R7 | Unsafe rollout or incomplete evidence | P1 | Release gates and pilot do not exist; CI results must not be presented as simulated release approval. |
| R8 | Browser data corruption or loss | P1 | LocalStorage is the only persistence; invalid JSON is not handled. No real multi-user guarantees. |
