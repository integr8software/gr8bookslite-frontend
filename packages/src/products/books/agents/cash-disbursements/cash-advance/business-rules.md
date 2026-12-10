# Cash Advance business rules and validations

## Request and employee policy

| Rule | Implemented check / reason | Verification |
| --- | --- | --- |
| Draft versus submission | Incomplete Draft is allowed. Submission requires a Requestor, an Advance Recipient, a default account and a nonzero amount; frontend mirrors these checks | `CashAdvanceValidation.ts`; backend `assertCashAdvanceDtoReady` / `assertCashAdvanceRowsReady` |
| Active company and branch | Company access and active company unit; draft update retains existing branch | Service `create`, `update`, `resolveBranchUnitId`; test foreign company and stale branch |
| Date Needed | Between document date and configured offset; separate liquidation due logic | `createRows`, `dateNeededAt`; boundary and time-unit tests |
| Liquidation term | Company/active selected term; requestor/employee default and configured override/fallback | `createRows`; selected/inactive/missing term and days fallback |
| Employee concurrent request | Request policies (BLOCK_ANY, BLOCK_OVERDUE, SPECIAL_APPROVAL, WITHIN_LIMIT) apply; with no configured limit an active advance blocks another request | Backend `CashAdvanceLimitService.assertSubmission`; Closed no longer counts |
| Employee limit | Employee utilization across all types plus the request must not exceed the employee limit (or Company Default Employee Limit); null unlimited, zero enforced | Backend `services/cash-advance-limit.service.ts`; frontend `CashAdvanceLimitData.ts` mirror |
| Cash Advance Type limit | That employee's utilization of the same type plus the request must not exceed the type limit; checked independently of the employee limit | Same; each excess reported separately |
| Above-limit submission | BLOCK rejects; ALLOW_WITH_WARNING needs submitter acknowledgement and an active CA approval rule, and is flagged for approver acknowledgement | `overLimitSubmission`; `limitEvaluation` persisted |
| Amount approval | One approval row per CA, keyed by the CA ID; approved amount 0..requested and positive; original request preserved | Approval Management CA amount branch; negative, excessive, foreign/missing/duplicate row tests |
| Release authorization | Stored approved amount when present, otherwise requested; setting changes do not silently erase historical approval | Copy-source/settlement services; partial releases and disabled setting with existing approval |

Header/display snapshots do not replace stable party/account IDs. A valid-looking employee name alone does not make a settlement eligible.

## Release and liquidation

1. CA must be approved/Posted and a source detail still available. Pending Draft/For Approval and Posted CV/DV consume release availability across both payment types.
2. Validate company, source/destination branch, employee identity, currency and amount. Preserve the source allocation. Generated cash/tax counterpart rows are not another advance allocation.
3. Only a posted voucher with qualifying posted journal counts as effective release. Pending reservation is distinct from actual cash paid.
4. Liquidation JV source must be a posted supported release. JV validates same-CA combined selection, company/branch/currency/rate and available balance.
5. COMBINED is default; SEPARATE rejects multi-release JV saves. A shortcut from a specific release must still re-resolve the CA and recheck availability.
6. Current frontend liquidation mode uses `JournalVoucherNoWithholding`, hides withholding controls and suppresses party WHT defaults. Preserve historical posted EWT evidence; do not rewrite it.
7. Posting must balance expense/VAT with employee advance/payable/tax lines. Source amount availability and party attribution come from actual posted evidence.

Owners: `gr8bookslite-backend/src/books/cash-disbursements/cash-advance/copy-from/cash-advance-copy-source.service.ts`, settlement service `state` / `getLiquidationSourceAvailability`, backend JV copy/accounting/service; frontend `packages/src/products/books/hooks/general-journal/journal-voucher/useJournalVoucherFormPage.ts`.

## Settlement and closure

| Condition | Effect |
| --- | --- |
| Advance Recipient is not an employee | Settlement rejects; every CA has exactly one Advance Recipient (decision 2026-11-18) |
| No qualifying final posted liquidation | Refund/reimbursement not ready |
| Pending liquidation | Must post/cancel before new settlement |
| Pending refund | Reserves employee advance and reduces further liquidation availability |
| Disabled refund destination | Reject receipt creation/linking for CA refund |
| Multiple receipt types while disabled | Reject switching refund type for that CA |
| Reimbursement based on gross | Reject amount exceeding net outstanding/payable evidence |
| Wrong source/currency/rate/branch/employee | Reject copied/link/posted settlement |
| Missing employee payable configuration | Reimbursement action unavailable or validation failure; configure before posting |
| Negative advance or payable balance | Not Ready / requires reconciliation; do not auto-close |
| Pending release/settlement, unlinked posted source, incomplete commitment | Prevent close |
| Generic status target Closed | Reject; use settlement close |
| Closed CA still reconciles | Reject reopen; reopening is for reconciliation failure |

`cancelRemainder` requires CA Posted, positive cent amount no greater than remaining unreleased commitment, and no pending release voucher. This cancels authorization without a cash journal. `close`/auto-close require zero derived settlement and posted payable balances, completed commitment, final posting and no pending/unlinked evidence.

CA active-voucher usage blocks request status changes/deletion. The response flag drives UI hiding but the server rechecks because another user can reserve the source after page load.

## Regression requirements

Do not reimburse EWT twice; do not add an unconfigured offset; do not count reimbursement as Released; do not replace Copy From source IDs (the CA ID) with transaction numbers; do not apply approval amounts as destructive changes to requested history; do not make the list's settlement math differ from CA/JV details. Retain existing `settlement.md` examples and frontend corrections in the README.

Backend utility/service specs assert settlement scenarios; missing browser/real-database coverage is listed in module testing. Attachment UI persistence and local CRUD authorization gaps remain documented issues, not authorized fixes.

## One Advance Recipient per Cash Advance (2026-11-18)

- A Cash Advance has a **Requestor** (who files it) and one **Advance Recipient** (the employee accountable for the funds). Limits, balances, Copy From and settlement use the Advance Recipient. There are no employee rows; the backend `cash_advance_details` table was removed.
- The form edits the recipient, amount, Responsibility Center and Particulars as fields (`ui/cash-disbursements/cash-advance/action/CashAdvanceRecipientFields.tsx`). Tables, reports and approval use the one-line view from `getCashAdvanceRecipientLine` in `data/cash-disbursements/cash-advance/CashAdvanceData.ts`.
- Entry presentation: the Advance Recipient section omits the Disbursement Type display; account mapping still follows Cash Advance Type. Quick Entry remains an Overview action, with no promotional prompt on the Add form.
- Several employees: use **Quick Entry** (`/quick-entry`, `ui/cash-disbursements/cash-advance/quick-entry/`). Each row becomes one **draft** CA through backend `POST /cash-disbursements/cash-advance/quick-entry` in one transaction (max 50). A failing row rolls back all rows and the backend message starts with `Row N:`, which the page shows on that row. The template and upload accept names or codes, and dates as YYYY-MM-DD. The same recipient on several rows only warns.
- CV/DV `cashAdvanceDetailId` keeps its name for compatibility but now carries the CA ID. (Superseded 2026-11-26: see `packages/src/products/books/agents/cash-disbursements/payment-voucher-source-links.md`.)
