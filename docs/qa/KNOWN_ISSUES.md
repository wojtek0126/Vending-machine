# Known issues and gaps

- **Observed by design/documentation:** reloading during processing can leave the transaction in `Processing`; no recovery or reconciliation exists.
- **Code inspection, not yet reproduced:** the status indicator is hard-coded online regardless of the stored device connectivity. The timer callback displays success even if completion reports `STOCK_CHANGED`.
- Administration, five-device fleet, central inventory, simulated API/hardware faults, logs/export, staged release management and QA dashboard are not implemented.
- Cypress execution and video evidence are unavailable in the current environment when the Cypress binary cannot be downloaded; see [results](TEST_RESULTS.md).
