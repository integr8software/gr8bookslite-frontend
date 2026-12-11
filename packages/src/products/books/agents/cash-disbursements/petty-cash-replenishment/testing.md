# Petty Cash Replenishment testing

Existing backend service/controller/mapper/copy-source specs live in `gr8bookslite-backend/src/books/cash-disbursements/petty-cash-replenishment/`. They were included in the earlier combined run: 54 suites / 482 tests passed across these processes and dependencies. This is historical verification from this documentation task, not a new run after the folder reorganization. Full commands/results and cross-module UAT remain at `packages/src/products/books/agents/cash-disbursements/processes/testing.md`.

Assertions include repeated PCV references, mixed source parties, distinct custodian/supplier IDs, selected tax IDs, usage/cancellation, generated-row exclusion and mapper contracts.

## Recommended scenarios — not executed

| ID | Scenario | Expected checks / evidence |
| --- | --- | --- |
| PC01 | PCV multiple suppliers, distinct taxes | Gross/VAT/EWT/cash correct across form/save/reload/report; no PCV-owned posting |
| PC02 | PCR two PCVs with different custodians | Permitted; source custodian and supplier preserved; header payee independent |
| PC03 | One PCV with multiple supplier details | Repeated flattened references accepted, full detail metadata survives |
| PC04 | Raw versus prefixed PCV copy | Expose K1 bypass using exhausted/cancelled/wrong-branch source; approved fix must enforce same invariant on both spellings |
| FUND01 | Partial gross/net replenishment | Both caps maintained independently; zero-net and rounding cases |
| FUND02 | RFR/PCR paid partly by CV and DV | Combined reservations never exceed source; editing own voucher excludes its old use |
| FUND03 | Cancel/disapprove/delete downstream | Consumption and protected status behavior tested separately; correct blocking document reported |
| FUND04 | Same currency/different rate | Explicit policy asserted; no silent conversion or rate overwrite |
| FUND05 | Save/approve bypass | Direct Saved with active workflow and insufficient approver rights; direct Closed/Cancelled create or Draft-edit payloads; mixed valid/incomplete rows; final approval source change |
| ALL01 | Permissions/company/branch | Each CRUD/status/history/audit/candidate endpoint; reserved role and destination-only permissions |
| ALL02 | Two concurrent transactions | Real PostgreSQL advisory-lock behavior, stale candidate, rollback; no duplicate source consumption |
| ALL03 | Save and reload attachments | Demonstrate missing persistence contract; no false upload success |
| ALL04 | Preview/report and audit | Supplier details/remarks/IDs and cash totals preserved; rendered layouts manually reviewed |

Controller delegation tests are not end-to-end payment tests. Mocked fixtures do not certify real FK/migration/lock behavior. No live database/API/browser/report render was run. No verified current frontend automated coverage was found for this module. Documentation-only reorganization does not require a production build or rerunning unchanged implementation tests.
