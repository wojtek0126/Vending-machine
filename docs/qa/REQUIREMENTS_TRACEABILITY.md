# Requirements traceability

| Requirement | Coverage | Status |
| --- | --- | --- |
| Nine visible stocked slots and identity selection | TC-01, smoke load | Automated, execution pending |
| Authorized dispense records transaction and one inventory change | TC-01, TC-07 | Unit executed; Cypress pending |
| Reject unauthorized, inactive, offline, empty and limit-exceeded requests without deduction | TC-02/03/05/06/09 | Domain unit executed; Cypress pending; empty UI blocks submission |
| Low stock at configured threshold | TC-04 | Cypress pending |
| Lost confirmation, synchronization, simulated hardware faults | TC-10, R5/R6 | Domain tests and browser walkthrough executed on simulator branch; Cypress pending |
| Reload recovery | TC-08, R3 | Not implemented; manual verification pending |
| Administration | TC-10 | Implemented; comprehensive UI regression pending |
| Release gates | TC-11, R7 | Not implemented; not tested |

Refer to [test results](TEST_RESULTS.md) for actual execution, not assumed coverage.
