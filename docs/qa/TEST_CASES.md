# Test cases

Common preconditions: local server running, seed state loaded in an isolated browser. Seed identities are fictional.

| ID | Priority | Objective and data | Steps | Expected | Automation |
| --- | --- | --- | --- | --- | --- |
| TC-01 | P0 | Seeded machine, EMP-1003, A1 | Select employee and dispense A1 | Completed transaction, A1 18→17, one movement and correlation ID | Cypress smoke; Playwright PW-01/02 |
| TC-02 | P0 | EMP-1001, restricted B2 | Select B2 and dispense | Rejected `NOT_AUTHORIZED`, B2 remains 8, no movement | Cypress permissions; Playwright PW-06 |
| TC-03 | P0 | A1 quantity 0 | Load machine | Out-of-stock warning, request disabled, no negative stock | Cypress inventory; Playwright PW-03 |
| TC-04 | P1 | A1 quantity 6, threshold 5 | Dispense A1 | Quantity 5 and low-stock indicator | Cypress inventory; Playwright PW-04 |
| TC-05 | P0 | Inactive EMP-1001 | Request A1 | Rejected, stock unchanged | Cypress permissions; Playwright PW-15; Vitest |
| TC-06 | P0 | Daily/monthly cap of one | Complete one transaction then request another | Second request rejected at appropriate limit | Playwright daily PW-16; Vitest daily/monthly; monthly UI not covered |
| TC-07 | P0 | Completed transaction | Apply same completion twice | One deduction and movement | Vitest; Playwright PW-02 covers one completed dispense |
| TC-08 | P1 | Processing transaction | Reload before completion | Open question: expected recovery; capture actual state and evidence | Manual; not yet executed |
| TC-09 | P1 | Offline device fixture | Request A1 | Domain rejects; compare displayed status to device state | Playwright PW-08 |
| TC-10 | P1 | Fault, sync and admin workflows | Exercise each simulated scenario | Defined by agreed feature criteria | Playwright PW-05, PW-07–14, PW-17; selected API Vitest tests |
| TC-11 | P1 | Release workflows | Exercise promotion and rollback | Defined by agreed feature criteria | Blocked: feature absent |
