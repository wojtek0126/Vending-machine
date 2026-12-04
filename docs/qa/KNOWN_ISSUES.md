# Known issues and gaps

- **Documented limitation:** reloading during processing can leave the transaction in `Processing`; automatic recovery for this case is not implemented. Lost-confirmation transactions have a separate manual reconciliation path.
- The previous baseline's hard-coded status and unconditional success message were changed in the simulator milestone; broader negative-path UI regression remains pending.
- Staged release management and autonomous AI QA analysis are not implemented. LocalStorage has no multi-tab coordination.
- Cypress execution and video evidence are unavailable in the current environment when the Cypress binary cannot be downloaded; see [results](TEST_RESULTS.md).
