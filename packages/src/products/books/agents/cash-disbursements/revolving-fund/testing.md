# Revolving Fund testing

Existing backend service/controller/mapper specs live in `gr8bookslite-backend/src/books/cash-disbursements/revolving-fund/`. They were included in the earlier combined run: 54 suites / 482 tests passed across these processes and dependencies. This is historical verification from this documentation task, not a new run after the folder reorganization. Full commands/results and cross-module UAT remain at `packages/src/products/books/agents/cash-disbursements/processes/testing.md`.

Assertions include approval without direct posting flags, readiness, active/cancelled replenishment usage, copied disbursement type and VAT/EWT DTO whitelist.

## Recommended scenarios — not executed

| ID | Scenario | Expected checks / evidence |
| --- | --- | --- |
| RF01 | RF multi-supplier -> RFR | Raw and prefixed payloads expose K1/K2; decide expected accepted shape before fix |
| FUND01 | Partial gross/net replenishment | Both caps maintained independently; zero-net and rounding cases |
| FUND03 | Cancel/disapprove/delete downstream | Consumption and protected status behavior tested separately; correct blocking document reported |
| FUND04 | Same currency/different rate | Explicit policy asserted; no silent conversion or rate overwrite |
| FUND05 | Save/approve bypass | Direct Saved with active workflow and insufficient approver rights; direct Closed/Cancelled create or Draft-edit payloads; mixed valid/incomplete rows; final approval source change |
| ALL01 | Permissions/company/branch | Each CRUD/status/history/audit/candidate endpoint; reserved role and destination-only permissions |
| ALL02 | Two concurrent transactions | Real PostgreSQL advisory-lock behavior, stale candidate, rollback; no duplicate source consumption |
| ALL03 | Save and reload attachments | Demonstrate missing persistence contract; no false upload success |
| ALL04 | Preview/report and audit | Supplier details/remarks/IDs and cash totals preserved; rendered layouts manually reviewed |

Controller delegation tests are not end-to-end payment tests. Mocked fixtures do not certify real FK/migration/lock behavior. No live database/API/browser/report render was run. No verified current frontend automated coverage was found for this module. Documentation-only reorganization does not require a production build or rerunning unchanged implementation tests.
