# Cash Advance configuration

## Cash Advance policy

The Module Settings Cash Advance screen groups policy configuration into Limits, Controls, Liquidation, Settlement, and Approval & Notifications. Cash Advance Type and Employee Cash Advance Limit maintenance have separate Financial Maintenance pages; Module Settings links to both from Limits. Cash Advance Types and employee limits are company-wide; settings may have a branch scope. New submitted advances select an active Cash Advance Type. An explicitly selected limit source uses either the type limit or the employee limit, falling directly to the company default when that source is unset; it never uses the other source. Existing settings with no selected source preserve the earlier type → permitted employee → company fallback. Open requests without any limit block a concurrent request. Posted release usage falls as liquidation and cash returns reconcile. The selected source is saved in the Cash Advance type snapshot; older snapshots preserve the earlier fallback policy.

The CA Type supplies the liquidation requirement and due date basis and term. When the type has no term, the module default applies to due-date calculation without displaying "Default" in the Liquidation Term field. Arrival and completion types ask for an expected date on the request and allow an authorized actual date after approval. Party Management no longer owns a liquidation term. Posted Cash Advances retain their saved liquidation term and type policy snapshots.

The two Financial Maintenance pages use module headers, table actions, and view/edit drawers. Cash Advance Type has an add drawer. Employee limits belong to existing active employee Party records, so Add Employee opens Party Management. Both pages accept reviewed Excel, CSV, TSV, or pasted imports. Cash Advance Type import creates types and resolves liquidation terms and payment methods by name or ID. Employee limit import matches existing Employee Codes and updates limits; a blank limit clears the override. Imports use the existing per-record APIs, so a server error can leave earlier rows saved; the dialog reports how many succeeded and the page refreshes.

Salary deduction, deadline notifications, overdue notifications, and business-hours calculation are saved as future settings; they have no operational effect yet. The current due date field is date-only, so hour terms are restricted to multiples of 24.

Owner: `gr8bookslite-backend/src/books/system-administration/module-settings/module-settings.service.ts` (`DefaultCashAdvanceSettings`, `getCashAdvanceSettings`, `saveCashAdvanceSettings`) and `save-cash-advance-settings.dto.ts`.

| Setting | Default | Implemented effect |
| --- | --- | --- |
| `approvalAmountEnabled` | false | Approvers can enter bounded approved amounts per stable employee detail when enabled; requested amounts remain history |
| `autoCloseEnabled` | true | Reconciled CA closes after relevant posted/linked settlement, JV and remainder-cancellation events |
| `journalVoucherReleaseMode` | COMBINED | Copy all eligible same-CA releases to one JV; SEPARATE restricts a JV to one release |
| `dueOffset`, `dueOffsetUnit` | 24, HOURS | Date Needed bounded from CA document date by configured offset |
| `defaultLiquidationDueDays` | 7 | Fallback due date when no applicable liquidation term |
| `allowLiquidationTermOverride` | false | Allows active selected liquidation term override |
| `defaultLimit` | null | No default monetary limit; a configured amount limits active plus requested authorizations |
| `limitSource` | null for existing settings | Explicit TYPE or EMPLOYEE selection uses only that source before the company default; null retains existing fallback rules |
| `allowPartyLimitOverride` | true | For existing settings without a selected source, allows the employee limit after an unset type limit; explicit TYPE or EMPLOYEE selection controls the source independently |
| `allowConcurrentRequests` | false | Existing company-wide For Approval/Posted employee request blocks another submitted request |
| `allowMultipleRefundDestinations` | false | A CA cannot switch across multiple refund receipt types unless enabled |
| `allowedRefundDocumentTypes` | AR | Enabled refund destinations; saved CR/OR selections are respected; provisional receipt is excluded |

Settings can be stored for company/branch. Older branch data missing Auto Close or JV release mode explicitly inherits the company value. Other setting fields use their implemented fallback/default logic; do not claim universal field-by-field inheritance without checking `getCashAdvanceSettings`.

Stored approved amounts continue to bound release even if amount approval is later disabled. Changing JV release mode does not rewrite historical posted journals. Manual Close is presented by `canManuallyClose` only when Auto Close is off, the CA is eligible, and user has CA UPDATE. Endpoint reconciliation remains authoritative.

Liquidation term selection resolves the uniquely matched requestor or first employee's term, permitted active override, then existing due-date/day fallback. Date Needed and liquidation due date are different concepts.

## Maintenance and setup

The dedicated pages live at `app/books/financial-maintenance/cash-advance-type/page.tsx` and `app/books/financial-maintenance/cash-advance-employee-limit/page.tsx`. Their frontend catalog and sidebar links reuse Module Settings (`MS`) access for now; backend edits still require `MS:update`. The independent permission split is deferred.

The Cash Advance Type page saves each type through its drawer; Module Settings keeps the policy Save Changes / Reset to Defaults footer. Its table uses the standard maintenance status badge, column visibility and saved table preferences. Each row has View, Edit, and status actions; View opens a read-only drawer with Close instead of Save. The Live label shows the date and time of the latest successful type-list fetch, including initial load, Refresh, save, and status updates. Description and audit columns are hidden initially. The default columns allocate more space to Cash Advance Type and narrower widths to Liquidation Term, Limit, Status, and Action while fitting the panel without an internal scrollbar; showing optional columns allows horizontal scrolling, and the main body scrolls for longer lists. Audit actors use the user IDs provided by the existing Cash Advance Type API; timestamps use the shared date-time formatter. Missing type limits and liquidation terms display as blank cells without changing the operational fallback rules above. Amount Range filters the explicitly configured type limit, excluding unset limits when a bound is applied and preserving zero as a configured value.

The type drawer uses a full-width name and shared limited description textarea, with Liquidation Term and Cash Advance Limit on one responsive row. An empty limit stays empty; entered amounts display two decimals on blur. The Liquidation Term dropdown offers the shared Add Terms dialog only with Terms Maintenance create permission, selects the created term, and refreshes the lookup. The dropdown preserves the hook's numerical name order (for example, 15 Days before 120 Days). The Add Terms inputs use the same square-corner styling as the drawer. The shared quick-add dialog renders at document level so its backdrop and panel cover an open drawer and the app navigation.

The Cash Advance request form uses the advanced dropdown for Cash Advance Type. Its Add action opens the same Cash Advance Type drawer used by the maintenance page, when the user has MS:update permission, and selects the saved type. An unset Liquidation Term displays blank even when the default policy determines the due date. Date Needed uses one editable date-time input and saves an ISO date-time within the configured bounds; read-only views show the formatted date and time.

The Cash Advance Type drawer keeps unsaved add and edit fields in a scoped local draft. Closing the drawer preserves changes for the next opening, Cancel discards them, and a successful type save clears the local draft. This applies when the drawer opens from either Cash Advance or Cash Advance Type maintenance.

The Limits tab uses the shared MoneyNumberField for the company default. The Employee Cash Advance Limit maintenance page uses it for employee limits. Both retain comma separators, two decimal places, blank/unset values and explicit zero. A shared question-mark tooltip explains limit selection and available capacity. Employee Cash Advance Limits fetches only active employee Party records in a searchable, sortable ModuleTable with complete employee name, editable limit and per-row Save and Discard actions; Employee Code is hidden by default and available through the column picker. The Add Employee button opens the Party Management drawer with Employee selected when the user has Party Management create access, then refreshes the limit list after creation. The Cash Advance Limit column is narrower than Employee Name, and the columns fit the panel without a horizontal scrollbar; actions wrap in narrower cells. Discard restores the last fetched or saved limit without an API call. Its amount range filters saved limits; unset limits are excluded when a bound is applied. Refresh fetches employee limits again, and the Live status immediately after the heading shows the date and time of the latest successful fetch. Row saves apply company-wide independently of the policy Save Changes footer, preserve unsaved edits on failure, and invalidate Party Management and Cash Advance queries. Employee names use individual name parts with the stored party name and employee code as fallbacks.

Checkboxes and radio options across Module Settings share centered flex rows, a consistent label line height, and fixed 16px controls without margins or shrinking. Keep label text in its own span so wrapped labels remain aligned with the control.

Module Settings and Cash Advance maintenance form inputs, selects, textareas, and dropdown controls have square corners. Text placeholders are gray. Save actions use the standard module primary button with white text. An unchanged employee limit row shows a disabled, outlined Saved action; editing the limit changes it to an active Save action until the row is saved successfully.

Module Settings follows Transaction Number Setup's responsive catalog pattern: below `xl`, select the module through a searchable advanced dropdown. At `xl` and above, cap the module list at 38rem and shrink it to fit shorter viewports; the list scrolls internally while the settings editor grows with its content. The app's main body scrolls through longer settings tabs and the footer. The sidebar keeps size containment. Branch scope, maintenance actions and save/reset controls stack on narrow screens; cards use smaller mobile padding, while wide record tables keep their own horizontal scrolling. Cash Advance Type filters use the toolbar's container width for one-, two- or four-column layouts.

Module Settings uses the full Cash Advance name in visible labels; `CA` remains an internal module code. Date Needed offset, liquidation days and reminder days use the shared whole-number keyboard/paste guards and reject fractional or exponent input on change. Numeric policy validation lives in `ModuleSettingsValidation.ts` and enforces whole-number bounds before saving, including reminder days (1–365). Money fields retain decimal support. The focused regression command is `node --test scripts/test-module-settings-numbers.cjs`; it covers numeric bounds, fractional days, blocked exponent entry/paste and decimal money limits.

Configure employee advance/payable disbursement types and linked posting accounts, active company/branch, approval rules, numbering, liquidation terms, currency/rate, bank/Check payment method, projects/RC and tax posting accounts. Employee-specific limits and term defaults come from Party Maintenance. Saved signatory names are not authorization. Number preview is not a reservation.

Use the existing tax engine/per-row rounding and resolved company posting accounts. CA-specific policy must not be applied to PCV/PCR/RF/RFR by analogy. Test disabled destinations, missing payable configuration, term/date boundaries, stored approvals after setting changes and branch fallback without changing shared settings during documentation QA.

## Hour-based liquidation, type defaults, balance, and duplicate releases (2026-11-17)

Implemented behavior, with backend rules in `gr8bookslite-backend` `docs/modules/cash-disbursement/cash-advance/CASH_ADVANCE_DOCUMENTATION.md`:

- **Cash Advance Type is required** on every save, drafts included (`validations/cash-disbursement/cash-advance/CashAdvanceValidation.ts`).
- **Hour terms.** Terms Maintenance has an `Hour` date mode. Hour terms are for Cash Advance liquidation only. `useTermDropdownOptions({ includeHours: true })` is used only by the CA Type drawer and the CA form; every credit-term picker keeps the default, which excludes them.
- **CA Type drawer fields.** The drawer sets Liquidation Term (hour terms allowed), Due Date Basis (Module Settings default, Fund Release, or Travel Arrival), and Default Payment Method.
- **Module Settings default.** Module Settings has Default Liquidation Hours (default 48, elapsed hours). It replaces the days input.
- **CA form "Liquidation Due".** A type-driven due date is read-only and comes from `describeCashAdvanceTypeDue` (`data/cash-disbursement/cash-advance/CashAdvanceData.ts`):
  - saved `liquidationDueAt`, when the record has one;
  - "Awaiting fund release", for the Fund Release basis before the release CV/DV posts;
  - a provisional due from the expected arrival, for the Travel Arrival basis.
- **Actual arrival.** The arrival is recorded as a date-time.
- **Payment Method prefill.** The CA Type default comes first, then the employee default.
- **Cash Advance Balance.** The label was "Available Cash Advance". The value comes from `GET /cash-disbursement/cash-advance/employee-balances`, which `useCashAdvance` queries and writes onto each row. The value is the applicable limit less outstanding advances, and it excludes the record being edited. The old client-side recomputation from party-lookup `totalCashAdvance` was removed: it deducted full posted amounts and ignored type limits.
- **Duplicate fund release.** CV/DV saves run through `useCashAdvanceReleaseGuard`. A backend 409 `CA_DUPLICATE_RELEASE` opens `CashAdvanceDuplicateReleaseDialog`, which lists the existing releases, flags likely duplicates, and requires a reason. The save is then retried with `cashAdvanceReleaseConfirmation`. The CA view's Release and Settlement Summary lists the confirmed installment releases.
- **Not done.** The Copy From picker does not yet show the `existingReleaseCount` chip.
- **Verification.** `tsc` and ESLint only; there is no frontend unit test runner.
