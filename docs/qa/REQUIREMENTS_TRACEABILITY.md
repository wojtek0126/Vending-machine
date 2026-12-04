# Requirements traceability

| Requirement | Coverage | Status |
| --- | --- | --- |
| Nine visible stocked slots and identity selection | TC-01, PW-01 | Playwright passed locally; Cypress run is tracked separately |
| Authorized dispense records transaction and one inventory change | TC-01, TC-07, PW-02 | Playwright and unit tests passed locally |
| Reject unauthorized, inactive, offline, empty and limit-exceeded requests without deduction | TC-02/03/05/06/09, PW-03/06/08/15/16 | Playwright passed for listed UI cases; monthly cap at domain level |
| Low stock at configured threshold | TC-04, PW-04 | Playwright passed locally |
| Lost confirmation, synchronization, simulated hardware faults | TC-10, R5/R6, PW-05/07–10 | Playwright selected UI scenarios and domain tests passed locally; broader fault variants excluded |
| Reload recovery | TC-08, R3 | Not implemented; manual verification pending |
| Administration | TC-10, PW-11–14/17 | Creation, refill, search and log CSV covered; edit/adjust/JSON scenarios excluded |
| Release gates | TC-11, R7 | Not implemented; not tested |

Refer to [test results](TEST_RESULTS.md) for actual execution, not assumed coverage.
