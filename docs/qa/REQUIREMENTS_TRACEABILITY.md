# Requirements traceability

| Requirement | Coverage | Status |
| --- | --- | --- |
| Nine visible stocked slots and identity selection | TC-01, smoke load | Automated, execution pending |
| Authorized dispense records transaction and one inventory change | TC-01, TC-07 | Unit executed; Cypress pending |
| Reject unauthorized, inactive, offline, empty and limit-exceeded requests without deduction | TC-02/03/05/06/09 | Domain unit executed; Cypress pending; empty UI blocks submission |
| Low stock at configured threshold | TC-04 | Cypress pending |
| Recovery, lost confirmation, synchronization, hardware faults | TC-08/10, R3/R5/R6 | Not implemented; not tested |
| Administration and release gates | TC-10, R7 | Not implemented; not tested |

Refer to [test results](TEST_RESULTS.md) for actual execution, not assumed coverage.
