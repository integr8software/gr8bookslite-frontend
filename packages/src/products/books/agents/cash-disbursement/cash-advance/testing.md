# Cash Advance testing

## Cash Advance Type fitted widths (2026-11-18)

- `node --test scripts/test-cash-advance-type-table.cjs scripts/test-cash-advance-type-account.cjs scripts/test-advanced-dropdown-portal.cjs`: 26 passing checks. The table suite now has 11 regressions, including exact panel-width sums, default shrink/stretch without scrolling or trailing gaps, oversized saved widths, container resize/observer cleanup, and drag/keyboard baselines using displayed widths.
- Full frontend ESLint, `tsc --noEmit`, and the production webpack build pass (257 static pages). Build verification used installed tool binaries outside the sandbox. Browser access was not retried after the earlier Chrome access rejection; these regressions use mocked geometry and real TanStack handlers.

## Cash Advance Type table defaults and widths (2026-11-18)

- `node --test scripts/test-cash-advance-type-table.cjs scripts/test-cash-advance-type-account.cjs scripts/test-advanced-dropdown-portal.cjs`: 22 passing checks. Seven table regressions cover the five-column default, mouse/touch and keyboard resizing, rendered table/column widths, reset, invalid saved values, user/company-scoped reload/save, and unchanged configuration for tables that do not opt in.
- Full frontend ESLint, `tsc --noEmit`, and the production webpack build pass. The build ran outside the sandbox using installed tool binaries, including all 257 static pages.
- Live browser verification was attempted through the computer-use skill, but access to Google Chrome was not approved. No browser inputs were performed.

## Advance Account selection verification (2026-11-18)

- `node --test scripts/test-cash-advance-type-account.cjs scripts/test-cash-advance-accounting-entries.cjs`: 18 passing regressions, including seven new hook/UI checks for Disbursement Type selection, quick-add callbacks, cancellation, draft preservation, permission/read-only restrictions, and lookup failure/retry. The account-application regression now follows the current single-recipient header contract.
- Backend account-resolution, type-maintenance, Cash Advance service, hour-liquidation, and saved-release-account suites: 80 passing tests. Backend TypeScript and targeted ESLint pass. Lookup and save/activation queries retain active/company/posting constraints while allowing any chart account category.
- Full frontend ESLint and `tsc --noEmit` pass. Checks used installed tool binaries directly because pnpm's pinned-version download could not resolve the package registry.
- Production webpack build passes outside the sandbox, including compilation, TypeScript, and all 257 static pages. Sandbox builds failed first in Turbopack's CSS child process and then on webpack's generated route directory permissions.
- These are mocked unit and component callback checks; no authenticated browser or live database workflow was exercised for this change.

## Linked accounting entries verification (2026-11-17)

- `node scripts/test-cash-advance-accounting-entries.cjs`: 7 passing regressions for document tabs/selection, actual rendered columns and totals, unavailable states, shared vouchers, and click/keyboard navigation.
- Backend accounting-entry, settlement-service, and controller suites: 125 passing tests. Backend TypeScript and targeted ESLint pass. Full frontend ESLint passes.
- Frontend TypeScript and production build are blocked by the workspace's unresolved `docx-preview` import in `AttachmentPreviewDialog.tsx`; the production bundle otherwise compiles. API regeneration retains the existing warehouse response compatibility types that are absent from Swagger.
- Related `test-cash-advance-type-account.cjs`: 4 pass. `test-journal-voucher-cash-advance.cjs`: 17 pass, 1 fails in the unchanged JV save-confirmation receipt-destination expectation.
- Browser visual verification is incomplete: the in-app browser could not reach localhost, and Windows Computer Use stopped because it could not determine Chrome's URL reliably. No live database or authenticated end-to-end workflow was exercised for this display change.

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

## CV/DV Cash Advance voucher summary panel

`CashAdvanceVoucherSummarySection` renders section 3 on CV/DV when a voucher line carries a CA source. Copy From Cash Advance (including the CA page's Create CV/DV prefill) sets `cashAdvanceDetailId` (the CA ID) and shows **Cash Advance Release Summary**. `CA-REIMBURSEMENT:<id>` lines show **Employee Reimbursement Summary**. View mode resolves sources from `settlement/process-sources`; add/edit derive them from the line entries. A code review on 2026-11-18 checked the release math against the backend `summary()` contract, the edit/posted double-count guards, the section renumbering (3–7) and the ledger anchor. It found no defect. Regression command: `node --test scripts/test-cash-advance-voucher-summary.cjs` (20 checks, including copied-line role classification). Edit of a legacy voucher whose saved CA lines lack `cashAdvanceDetailId` now resolves sources from the server like View (`getCashAdvanceVoucherTrackerSources`); its Current Voucher Amount uses the persisted allocation. Browser verification against live data has not been run.
