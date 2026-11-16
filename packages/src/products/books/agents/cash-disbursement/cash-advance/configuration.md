# Cash Advance configuration

## Cash Advance policy

The Module Settings Cash Advance screen groups configuration into Cash Advance Types, Limits, Controls, Liquidation, Settlement, and Approval & Notifications. Cash Advance Types are company-wide; settings may have a branch scope. New submitted advances select an active Cash Advance Type. An explicitly selected limit source uses either the type limit or the employee limit, falling directly to the company default when that source is unset; it never uses the other source. Existing settings with no selected source preserve the earlier type → permitted employee → company fallback. Open requests without any limit block a concurrent request. Posted release usage falls as liquidation and cash returns reconcile. The selected source is saved in the Cash Advance type snapshot; older snapshots preserve the earlier fallback policy.

The CA Type supplies the liquidation requirement and due date basis and term. When the type has no term, the module default applies. Arrival and completion types ask for an expected date on the request and allow an authorized actual date after approval. Party Management no longer owns a liquidation term. Posted Cash Advances retain their saved liquidation term and type policy snapshots.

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

The Module Settings Cash Advance Types tab saves each type through its drawer; the policy Save Changes / Reset to Defaults footer appears only on the policy tabs. Its table uses the standard maintenance status badge, column visibility and saved table preferences. Description and audit columns are hidden initially. Audit actors use the user IDs provided by the existing Cash Advance Type API; timestamps use the shared date-time formatter. Missing type limits and liquidation terms display as blank cells without changing the operational fallback rules above. Amount Range filters the explicitly configured type limit, excluding unset limits when a bound is applied and preserving zero as a configured value.

The type drawer uses a full-width name and shared limited description textarea, with Liquidation Term and Cash Advance Limit on one responsive row. An empty limit stays empty; entered amounts display two decimals on blur. The Liquidation Term dropdown offers the shared Add Terms dialog only with Terms Maintenance create permission, selects the created term, and refreshes the lookup.

The Limits tab uses the shared MoneyNumberField for the company default and employee limits, including comma separators, two decimal places, blank/unset values and explicit zero. A shared question-mark tooltip explains limit selection and available capacity. Employee Cash Advance Limits is a searchable, sortable ModuleTable with employee code, complete employee name, editable limit and a per-row Save action. Row saves apply company-wide independently of the policy Save Changes footer, preserve unsaved edits on failure, and invalidate Party Management and Cash Advance queries. Employee names use individual name parts with the stored party name and employee code as fallbacks.

Checkboxes and radio options across Module Settings share centered flex rows, a consistent label line height, and fixed 16px controls without margins or shrinking. Keep label text in its own span so wrapped labels remain aligned with the control.

Module Settings follows Transaction Number Setup's responsive catalog pattern: below `xl`, select the module through a searchable advanced dropdown and use normal page scrolling. At `xl` and above, retain a consistent 38rem frame for the sidebar and settings editor across tabs; the module list and editor scroll internally so longer tabs do not resize the desktop frame. The sidebar keeps size containment. Branch scope, maintenance actions and save/reset controls stack on narrow screens; cards use smaller mobile padding, while wide record tables keep their own horizontal scrolling. Cash Advance Type filters use the toolbar's container width for one-, two- or four-column layouts so the desktop sidebar cannot squeeze them into an overflowing row.

Module Settings uses the full Cash Advance name in visible labels; `CA` remains an internal module code. Date Needed offset, liquidation days and reminder days use the shared whole-number keyboard/paste guards and reject fractional or exponent input on change. Numeric policy validation lives in `ModuleSettingsValidation.ts` and enforces whole-number bounds before saving, including reminder days (1–365). Money fields retain decimal support. The focused regression command is `node --test scripts/test-module-settings-numbers.cjs`; it covers numeric bounds, fractional days, blocked exponent entry/paste and decimal money limits.

Configure employee advance/payable disbursement types and linked posting accounts, active company/branch, approval rules, numbering, liquidation terms, currency/rate, bank/Check payment method, projects/RC and tax posting accounts. Employee-specific limits and term defaults come from Party Maintenance. Saved signatory names are not authorization. Number preview is not a reservation.

Use the existing tax engine/per-row rounding and resolved company posting accounts. CA-specific policy must not be applied to PCV/PCR/RF/RFR by analogy. Test disabled destinations, missing payable configuration, term/date boundaries, stored approvals after setting changes and branch fallback without changing shared settings during documentation QA.
