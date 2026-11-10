# Cash Advance testing

CA request/copy/mapper/settlement specs under `gr8bookslite-backend/src/books/cash-disbursement/cash-advance/` and JV/approval/settings/CV/DV/receipt dependencies were included in the original 54-suite / 482-test passing runs. No implementation tests were rerun merely for this documentation reorganization. Full commands/results: `packages/src/products/books/agents/cash-disbursement/processes/testing.md`.

Existing assertions cover policy/approved release amounts/source usage, net settlement/readiness/candidates and close/reopen. Controller delegation and mocked persistence are not real API/DB end-to-end evidence.

## Recommended process regressions — not executed

| ID | Scenario | Expected checks / evidence |
| --- | --- | --- |
| CA01 | Draft -> submit with/without workflow | Incomplete Draft retained; complete submission routes correctly; number stable/official at correct boundary |
| CA02 | Two employees, bounded row approval | Original requested amounts unchanged; correct stable IDs and approved totals; current single-employee settlement restriction exposed |
| CA03 | Request limit and concurrency | Active company-wide For Approval/Posted counted; Closed excluded; default versus party override and exact limit boundary |
| CA04 | Partial CV then DV release | Remaining approved amount reduced by both active reservations; only posted journal-backed releases count paid |
| CA05 | Two releases, combined/separate JV settings | COMBINED selects eligible same-CA releases; SEPARATE rejects multiple; stale shortcut rechecks |
| CA06 | Exact/under/over liquidation without withholding | Refund/payable values correct; balanced journals; CA list/detail/JV agree |
| CA07 | Historical posted JV with EWT | 5,000 released, 5,450.90 net ->450.90 payable; no gross reimbursement or tax offset |
| CA08 | Partial refunds/reimbursements | Effective amounts count once; pending reserve; no overpayment; reimbursement excluded from Released |
| CA09 | Disabled refund destination/mixed receipt types | Configured rule enforced for draft, post and final approval |
| CA10 | Auto Close on/off; cancel remainder | Reconciled close only; manual flag/action correct; pending/unlinked sources block |
| CA11 | Closed record becomes inconsistent | Reopen only when reconciliation fails; posted historical data not silently rewritten |
| ALL01 | Permissions/company/branch | Each CRUD/status/history/audit/candidate endpoint; reserved role and destination-only permissions |
| ALL02 | Two concurrent transactions | Real PostgreSQL advisory-lock behavior, stale candidate, rollback; no duplicate source consumption |
| ALL03 | Save and reload attachments | Demonstrate missing persistence contract; no false upload success |
| ALL04 | Preview/report and audit | Supplier details/remarks/IDs and cash totals preserved; rendered layouts manually reviewed |

Existing manual scenarios: `docs/cash-advance-uat-test-scenarios.md`, `docs/cash-advance-insufficient-test-guide.md`. The historically cited `packages/src/products/books/services/cash-disbursement/cash-advance/CashAdvanceApi.test.ts` is absent; current frontend coverage is not established by that reference. Real company/branch/auth, lock/migration, browser/check-default/settlement-display, attachment and PDF QA remain open.
