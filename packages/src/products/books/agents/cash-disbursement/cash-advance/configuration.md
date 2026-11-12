# Cash Advance configuration

## Cash Advance policy

The Module Settings Cash Advance screen groups configuration into CA Types, Limits, Controls, Liquidation, Settlement, and Approval & Notifications. CA Types are company-wide; settings may have a branch scope. New submitted advances select an active CA Type. The type's limit takes precedence over the Party employee limit, which takes precedence over the company default. A missing limit falls through to the next level. Open requests without any limit block a concurrent request. Posted release usage falls as liquidation and cash returns reconcile.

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
| `allowPartyLimitOverride` | true | Employee-specific `cashAdvanceLimit` can override default limit |
| `allowConcurrentRequests` | false | Existing company-wide For Approval/Posted employee request blocks another submitted request |
| `allowMultipleRefundDestinations` | false | A CA cannot switch across multiple refund receipt types unless enabled |
| `allowedRefundDocumentTypes` | AR | Enabled refund destinations; saved CR/OR selections are respected; provisional receipt is excluded |

Settings can be stored for company/branch. Older branch data missing Auto Close or JV release mode explicitly inherits the company value. Other setting fields use their implemented fallback/default logic; do not claim universal field-by-field inheritance without checking `getCashAdvanceSettings`.

Stored approved amounts continue to bound release even if amount approval is later disabled. Changing JV release mode does not rewrite historical posted journals. Manual Close is presented by `canManuallyClose` only when Auto Close is off, the CA is eligible, and user has CA UPDATE. Endpoint reconciliation remains authoritative.

Liquidation term selection resolves the uniquely matched requestor or first employee's term, permitted active override, then existing due-date/day fallback. Date Needed and liquidation due date are different concepts.

## Maintenance and setup

Configure employee advance/payable disbursement types and linked posting accounts, active company/branch, approval rules, numbering, liquidation terms, currency/rate, bank/Check payment method, projects/RC and tax posting accounts. Employee-specific limits and term defaults come from Party Maintenance. Saved signatory names are not authorization. Number preview is not a reservation.

Use the existing tax engine/per-row rounding and resolved company posting accounts. CA-specific policy must not be applied to PCV/PCR/RF/RFR by analogy. Test disabled destinations, missing payable configuration, term/date boundaries, stored approvals after setting changes and branch fallback without changing shared settings during documentation QA.
