# Cross-process testing and verification record

## Checks performed on 10 November 2026

Both runs used the existing backend Jest configuration and mocked test fixtures. Working directory: `gr8bookslite-backend`.

```powershell
node --experimental-vm-modules node_modules/jest/bin/jest.js --runInBand --silent --testPathPatterns='cash-disbursements/(cash-advance|petty-cash-voucher|petty-cash-replenishment|revolving-fund|revolving-fund-replenishment|pcf-rf-count-sheet)|general-journal/journal-voucher|system-administration/(approval-management|module-settings)'
```

Result: **33 suites passed; 368 tests passed**.

```powershell
node --experimental-vm-modules node_modules/jest/bin/jest.js --runInBand --silent --testPathPatterns='cash-disbursements/(cash-voucher|disbursement-voucher)|cash-receipts/(acknowledgement-receipt|collection-receipt|official-receipt)'
```

Result: **21 suites passed; 114 tests passed**. Combined distinct runs: **54 suites, 482 tests passed**. No production fixes or new test files were introduced.

Documentation verification includes source path/link checks, arithmetic checks for accounting examples, review of current enum/transition/usage predicates and final Git diff/scope checks. No lint/build/typecheck was run: edits are Markdown only and do not change framework/source contracts. No browser, real database, HTTP integration, migrations or report renders were run.

The original layout was validated before this reorganization. Those layout counts are superseded. Implementation tests were not rerun for Markdown relocation; final link/source/scope checks for the new layout are recorded below.

## Existing coverage and its limits

All backend paths below have prefix `gr8bookslite-backend/src/books/`.

| Feature | Tests inspected/executed | Actual assertions / limits |
| --- | --- | --- |
| CA | `cash-disbursements/cash-advance/*.spec.ts`, copy-source and mapper specs | Request policy, approved amounts, active source use, source allocation, settlement math/readiness/net amounts/close/reopen and candidate metadata; mocked persistence |
| JV | `general-journal/journal-voucher/` service/controller/accounting/lookup/copy/mapper/detail utility and DTO specs | Source restrictions, normalized detail mapping, journal construction/validation and source availability; no migration execution |
| PCV | `cash-disbursements/petty-cash-voucher/` service/controller/mapper specs | Readiness, saved approval audit, separate disbursement type/account, gross/ATC/cash aggregates, history and delegation |
| PCR | `cash-disbursements/petty-cash-replenishment/` service/controller/mapper/copy-source specs | Repeated PCV references accepted, mixed source parties, separate custodian/supplier IDs, selected tax IDs, source usage and reversal/deletion, generated-row exclusion |
| RF | `cash-disbursements/revolving-fund/` service/controller/mapper/DTO specs | Approval without direct posting flag, readiness, usage after cancelled/active replenishment, source disbursement type and VAT/EWT whitelist |
| RFR | `cash-disbursements/revolving-fund-replenishment/` service/controller/mapper/copy-source specs | Usage/cancellation, source-ID filters, separate account/type and tax IDs, readiness, generated-row exclusion; no full multi-supplier frontend-to-service assertion found |
| PCF/RF Count Sheet | `cash-disbursements/pcf-rf-count-sheet/pcf-rf-count-sheet.service.spec.ts` | Temporary displayed number and final number on submission; not full count/variance or lookup eligibility coverage |
| Approval/settings | `system-administration/{approval-management,module-settings}/*.spec.ts` | CA amount approval, final settlement validation, module settings and inheritance; not proof of all fund approval authorization/source guards |
| CV/DV and AR/CR/OR | Corresponding cash-disbursements/cash-receipts suites in second run | Accounting/source/service/controller/mapper regressions present; mocked tests do not certify full tenant/branch/real-payment behavior |

Controller tests named complete workflow generally assert delegation to mocked services; they are not end-to-end payment tests. A passing suite is not evidence that an unasserted business invariant is covered.

Existing frontend manual UAT: `docs/cash-advance-uat-test-scenarios.md` and `docs/cash-advance-insufficient-test-guide.md`. The previously cited frontend `CashAdvanceApi.test.ts` is absent in this checkout; no current automated frontend coverage was verified for these three process folders.

## End-to-end scenario matrix — recommended, not executed

Use isolated test company/branch/accounts and configured employee/supplier defaults. Compare frontend totals, saved API response, source availability, audit/history and actual posted journal after reload.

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
| PC01 | PCV multiple suppliers, distinct taxes | Gross/VAT/EWT/cash correct across form/save/reload/report; no PCV-owned posting |
| PC02 | PCR two PCVs with different custodians | Permitted; source custodian and supplier preserved; header payee independent |
| PC03 | One PCV with multiple supplier details | Repeated flattened references accepted, full detail metadata survives |
| PC04 | Raw versus prefixed PCV copy | Expose K1 bypass using exhausted/cancelled/wrong-branch source; approved fix must enforce same invariant on both spellings |
| RF01 | RF multi-supplier -> RFR | Raw and prefixed payloads expose K1/K2; decide expected accepted shape before fix |
| RF02 | Mixed RF custodians -> RFR | UI/backend disagreement exposed; approved party policy asserted end to end |
| FUND01 | Partial gross/net replenishment | Both caps maintained independently; zero-net and rounding cases |
| FUND02 | RFR/PCR paid partly by CV and DV | Combined reservations never exceed source; editing own voucher excludes its old use |
| FUND03 | Cancel/disapprove/delete downstream | Consumption and protected status behavior tested separately; correct blocking document reported |
| FUND04 | Same currency/different rate | Explicit policy asserted; no silent conversion or rate overwrite |
| FUND05 | Save/approve bypass | Direct Saved with active workflow and insufficient approver rights; direct Closed/Cancelled create or Draft-edit payloads; mixed valid/incomplete rows; final approval source change |
| CS01 | Both fund types count arithmetic | Server ignores supplied denomination amount and recomputes; implemented formula asserted separately from approved policy |
| CS02 | Partial/cancelled replenishment in lookup | Expose “none relation” behavior; do not mistake picker for outstanding balance |
| CS03 | Submitted edit/delete and status strings | Actual endpoint restrictions captured; approved lifecycle expectations separate |
| ALL01 | Permissions/company/branch | Each CRUD/status/history/audit/candidate endpoint; reserved role and destination-only permissions |
| ALL02 | Two concurrent transactions | Real PostgreSQL advisory-lock behavior, stale candidate, rollback; no duplicate source consumption |
| ALL03 | Save and reload attachments | Demonstrate missing persistence contract; no false upload success |
| ALL04 | Preview/report and audit | Supplier details/remarks/IDs and cash totals preserved; rendered layouts manually reviewed |

## Regression priorities

Issue ownership: K1/K6/K13 are retained under Petty Cash Replenishment; K2/K3 under Revolving Fund Replenishment; K4/K10/K11/K12 under Cash Advance; K5/K7 under Petty Cash Voucher; K8/K9 under PCF/RF Count Sheet. Each module index links its findings and tests.

First add boundary tests for raw-reference bypass and RF multi-supplier/mixed-party conflicts; helper-only tests cannot catch these mapper-to-service mismatches. Then cover authorization/direct approval, final approval source revalidation, PCF/RF Count Sheet filters/formula/lifecycle and durable attachment expectations.

Unit tests can protect computations and called guards. A real database is needed for FK/migration/locking guarantees; a browser/API cycle is needed for client labels, read-only state, query refresh, navigation, check defaults and all three CA settlement displays.


## Documentation reorganization verification

Technical references now live under CA, PCV, PCR, RF, RFR and PCF/RF Count Sheet. The Cash Disbursement root contains only its README index. Each of the three process folders has a business procedure and a separate system workflow. All 13 issue IDs and 19 original invariant rows are retained under module owners; existing CA settlement corrections and the Request for Payment guide are preserved.

Post-write checks verified relative links, concrete source paths, JSON/fence/table structure, changed-file scope and a clean backend checkout. The historical missing frontend test remains explicitly labelled. No production tests were rerun for this Markdown-only reorganization.
