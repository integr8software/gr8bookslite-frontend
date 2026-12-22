# Funds

Module code `FUND`. Route `/books/financial-setup/funds`. Each record is one accountable petty cash or revolving fund. It is not a fund type and not a voucher.

## Decisions (confirmed by the user 2026-11-27)

| Decision | Reason |
| --- | --- |
| A fund master is required for new PCV, RF, PCR, RFR and PCF/RF Count Sheet submissions (phases 3 to 5). Legacy rows keep no fund. | Supersedes the 2026-11-23 "no fund master" count sheet decision. Each fund needs its own identity, custodian and history. |
| Fund Type is the fixed classification `PETTY_CASH` / `REVOLVING_FUND`. No Fund Type table. | Workflow (PCV/PCR vs RF/RFR) must not depend on editable names. |
| Exactly one custodian per fund: an ACTIVE `EMPLOYEE` party of the company, checked by the backend. One employee may hold several funds. | Accountability rule; reuses Parties. |
| The fund Responsibility Center defaults from the custodian's assigned center. The user can change it before funding. A manual or saved RC survives later custodian selections. It never re-syncs with Parties later. | Fund ownership and employee assignment are separate concepts. |
| A new fund is `PENDING`. It becomes `ACTIVE` only when its establishment payment is received (phase 2). Active funds can be `SUSPENDED` and reactivated. | Creating a fund record does not put cash in the custodian's hands. |
| After funding, custodian, currency and branch cannot be edited directly; they show a padlock with the reason in a tooltip. The Responsibility Center stays editable in Edit Fund and then asks for a reason (decision 2026-12-22, replaces the Reassign Responsibility Center action). | Custodian changes need a controlled turnover. The reason is kept in the Activity Log. |
| Authorized amount and balances are derived from fund documents; Fund columns cache the current result for lists. | One source of truth. The separate approved Authorized Fund Amount (2026-12-22) is a ceiling, not a balance. |

## Files

- UI: `packages/src/products/books/ui/financial-setup/funds/` (list page, add/edit/view drawer, fields, table row)
- Data and test: `packages/src/products/books/data/financial-setup/funds/FundsData.ts` (`applyFundCustodian` holds the center default rule)
- Validation: `packages/src/products/books/validations/financial-setup/funds/FundsValidation.ts`
- API: `packages/src/products/books/services/financial-setup/funds/FundsApi.ts`, using the Orval client `packages/src/shared/generated/api/funds/`

The list uses fixed column widths with resizing off, to avoid the saved-sizing freeze seen on the count sheet list.

## Verification

Frontend verification uses TypeScript and targeted ESLint; do not add frontend test files. Backend regressions are in `gr8bookslite-backend/src/books/financial-setup/funds/`.

## Lifecycle completion (2026-11-28)

The view drawer includes Fund Setup, Balance and Transaction History. Under the action buttons it shows the status badge and a one-line notice for Pending, Suspended, For Closure and Closed (`FundStatusNotices`). Suspend/Reactivate is available in the drawer as well as on the list row. Complete Turnover explains, and disables Confirm, when the fund has no approved Turnover count sheet. An approved opening shows no required marks. Transaction History labels its two tables Cash Movements and Activity Log, wraps descriptions, and shows "Balance before this period". The row's ⋯ menu Banknote action reads Give Funds for a Pending fund and Establish Fund for an Active one (2026-12-22). Custodian History and Count Sheets tabs were removed (2026-12-22): custodian changes show as audit events in Transaction History, and a fund's count sheets are found by searching the PCF/RF Count Sheet list. The fund history API still returns both, and the Complete Turnover dialog reads its count sheets from it. History supports date filters, paging, carried opening balances and audit events. Turnover and closure use confirmed dialogs and server-enforced gates. A posted permanent write-off may be finalized at closure after the remaining cash is returned; original funding and settlements stay in history.

`useFundDocumentCopyFrom` loads active-company/branch fund and Count Sheet candidates on demand. OR/AR/CR offer Fund Return and Count Sheet Settlement; JV offers Count Sheet Settlement. Receipt settlements debit the fund account (recognize overage or restore a written-off shortage), while JV can credit the fund for write-offs. Users select balancing accounts through existing entry tools. Receipt/JV changes invalidate fund and Count Sheet queries.

## Fund setup: New Fund or Existing Fund (decision 2026-12-01)

- A Pending fund opens on the **Fund Setup** tab (`FundOpeningPanel`, `useFundOpening`). **New Fund** is unchanged: an establishment CV/DV through Copy From → Fund. **Existing Fund** records an opening: cutoff (Asia/Manila), authorized allocation, actual cash, adopted app vouchers (picker from `GET :id/opening/candidates`) and historical vouchers. Historical vouchers need a number, date, supplier, remaining amount and evidence; gross/VAT/EWT/net are evidence only.
- Save Draft validates fields (`FundOpeningValidation`). Submit also requires cash + outstanding = allocation exactly, compared in centavos. The server re-checks everything. The panel shows the totals and a Balanced/difference indicator, plus the no-checks-on-hand limitation.
- Approval follows the Funds (`FUND`) rules in Approval Management; the separate `FOPN` module was removed (2026-12-02). Approve/Disapprove buttons appear only when the current approval transaction allows the user (`canUpdateStatus`); there is no direct activation. Recall (FOR_APPROVAL) and Cancel Opening (reason required once approved) call `PATCH :id/opening/status`. Errors show the backend message.
- PCV/RF opening vouchers show an "Opening" badge instead of Release Cash / Undo Release.
- CV/DV Copy From PCR/RFR: a line without a disbursement type that carries a stored account (a historical opening line, charged to the fund account by the server) debits that account with no tax (`getHistoricalReplenishmentAccount`).
- The approval inbox lists fund openings (module `FUND`) without a source link; there is no `/view` route for a fund.
- No frontend test files; verified with `npx tsc --noEmit` and ESLint on the changed files.

## Accounting method (decision 2026-12-01)

- **Fund form layout (2026-12-02; section redesign reverted by the user 2026-12-22):** two columns in this row order: Fund Type / Fund Code; full-width Fund Name; Custodian Name / Responsibility Center; Accounting Method / Fund Account Title; full-width Authorized Fund Amount; Cash Over Account Title / Cash Short Account Title; Project Name / Currency; full-width Remarks. Fields stack on small screens. Account codes remain in lookup options and draft state, without separate code inputs.
  - `Accounting Method *` offers Imprest (default) and Fluctuating.
  - A (?) help icon beside the label describes both Imprest and Fluctuating on hover or keyboard focus.
  - Once the fund leaves Pending, the field is read-only with "Locked once the fund is established or opened."
  - The server also rejects a change on a Pending fund that has a live opening or establishment payment, and that message is shown.
  - There is no change-method action.
- **Cash Over / Cash Short (2026-12-02):** separate account title pickers. Both select any active posting account (2026-12-22; previously Cash Over was revenue-only and Cash Short expense-only). Selection, clearing and quick-add update each account's title and code independently. Saved accounts remain visible when absent from the lookup. Cash Over prefills overage recognition; Cash Short prefills shortage write-off JVs. Existing funds without Cash Short retain manual write-off selection. Recovery receipts still select the original write-off account, which may differ from today's setting.
- **PCV/RF accounting section title** (`useFundVoucherAccountingTitle`, `getFundVoucherAccountingTitle`):
  - Imprest: "Accounting Entries (Memo Only)".
  - Fluctuating before release: "Accounting Entries (Preview · posts on Release Cash)".
  - Fluctuating after release: "Accounting Entries · Posted (JE n)".
  - While editing, the selected fund decides the method; in view mode the server's `fundAccountingMethod` and `releaseJournal` decide.
- **PCR/RFR:** the section title is "Accounting Entries (Memo Only)". Recognized sources (EXTERNAL opening vouchers and released Fluctuating vouchers) come from the backend Copy From candidates as fund-account lines with no disbursement type or tax. The existing copy flow and `getHistoricalReplenishmentAccount` then debit the fund account in the CV/DV. A PCR/RFR cannot mix recognized and ordinary sources.
- **Count Sheet form:** the summary shows the Accounting Method. For Fluctuating it also shows "Expected Cash (Basis less Outstanding)" and "Physical Cash and Checks on Hand" (`getPcfRfExpectedCash`). Over/(Short) is unchanged, because the two views give the same variance. The printed report keeps the imprest layout.
- Generated client regenerated with `pnpm api:generate` after the backend `openapi:generate`. Verified with `npx tsc --noEmit`, ESLint on the changed files and `pnpm build`.

## Authorized Fund Amount and Give Funds (decision 2026-12-22)

- `Authorized Fund Amount *` (`MoneyNumberField`, required, > 0) is the most cash the fund may hold. Saving a new amount submits it under the Funds (`FUND`) approval rules: approved at once when no rule applies or the user is an approver, otherwise it waits For Approval and is approved in Approval Management (reference `FLMT`). The server is the source of these rules.
- While a request waits, the field is read-only and shows "Awaiting approval: amount (number). Recall". Recall calls `PATCH :id/limit/status`.
- The server blocks Establishment/Increase CV/DV and opening submissions above the approved limit, or when no limit is approved, and its message is shown on the voucher.
- **Give Funds** (row action, Banknote icon, `FundsTableRow`) for Pending and Active funds with an approved limit, shown only with `permissions.canCreateCv` or `canCreateDv`. With one permission it opens that voucher's `/add?sourceFundId=<id>` directly; with both, `FundGiveFundsDialog` offers Cash Voucher / Disbursement Voucher. The existing auto Copy From picks Establishment (Pending) or Increase (Active). The voucher keeps its own approval.
- **Details** (row action, FileText icon) opens `FundDetailsDrawer` with the lifecycle tabs (`FundLifecyclePanel`). The View drawer shows the fund fields only (decision 2026-12-22: one drawer was too crowded).
- New funds prefill Cash Over / Cash Short from `GET default-accounts` (`cashOver`, `cashShort`, roles `CD:CASH_OVER` / `CD:CASH_SHORT`) once, only into empty fields (`useFundAccountTitle`).
- Verified with `npx tsc --noEmit` (only stale gitignored test files fail) and ESLint on the funds folders.

## Funding follow-up (decision 2026-12-22)

- Over-limit message from the server: "The amount entered exceeds the remaining authorized amount of X."
- CV/DV Copy From → Fund asks `GET options?forFunding=true`: only Pending/Active funds with an approved Authorized Fund Amount and a remaining balance are listed, each with `remainingFundingAmount`. Copying fills the fund line with that amount; the user may lower it.
- After a save that approves the limit at once (approver or no rule), a user who can add CV/DV gets "Give funds now?": Cash Voucher / Disbursement Voucher (only those permitted) open `/add?sourceFundId=<id>`; Later closes as before.
- Status labels (display only, enum unchanged): Pending → "Awaiting Funding", or "For Approval" while its Authorized Fund Amount waits; Active with less cash given than the limit → "Partially Funded" (`getFundStatusLabel`). The statistics card reads "Awaiting Funding".
