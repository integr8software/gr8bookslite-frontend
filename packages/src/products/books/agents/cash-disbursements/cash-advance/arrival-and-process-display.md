# Arrival timestamps and process display

Implemented 18 November 2026 against the current single-recipient Cash Advance contract.

## Cash Advance pages

View uses General Information (1), Transaction Information (2), Accountable Employee (3), Status & Balances (4), Cash Advance Status (5), Release and Settlement Summary (6), Cash Advance Settlement History (7), Accounting Entries (8), and Attachments, Approval & Audit (9). History includes pending, posted, cancelled, and disapproved links with explicit transaction purposes. View CA Ledger scrolls to Accounting Entries, which uses tabs for the Cash Advance memorandum preview and linked document journals. The memorandum tab includes the saved CA number, and its Column control sits at the right of the tab row instead of above the grid. Cash Advance Status shows a note only for reconciliation, overdue liquidation, ready-to-close, or closed states. It does not sum release and liquidation as one financial balance.

Before a JV liquidation, the CA View tracker shows Cash Advance, eligible CV/DV release options or linked releases, and JV. Additional eligible releases stay in the release step's actions menu rather than appearing after JV as extra stages. View omits the settlement stage until a refund/reimbursement outcome or settlement document exists; other process trackers use a neutral Settlement label while the outcome is unknown.

Add uses the first three entry sections, Memorandum Entries (4), and Attachments, Approval & Audit (5). Saved Edit adds release/settlement (4), linked history (5), Accounting Entries with tabs for the memorandum preview and linked journals (6), and the supporting panel (7). Purpose uses `particulars`; header Remarks remains separate. Recipient Limit and Balance retain their existing availability semantics. Existing approval, release, settlement, and closure eligibility remain server-owned.

## Expected and actual arrival

Arrival types, including an inherited Module Settings basis, accept Expected Arrival Date & Time. Submission requires an exact expected arrival; incomplete drafts are allowed. The API persists `expectedEventAt` and `actualEventAt` alongside the legacy date-only fields. The frontend converts inputs and displays timestamps in Asia/Manila independently of the workstation timezone. Hour deadlines use elapsed hours; other units retain existing calendar rules. Actual event updates recalculate the existing exact due instant.

Old date-only records show Time unspecified. No synthetic midnight or recalculation is introduced by the migration. Quick Entry can retain entered/imported timestamps and continues creating drafts.

Apply Books migration `20261118120000_cash_advance_event_timestamps` before the updated backend. It adds two nullable TIMESTAMPTZ columns without backfilling unknown historical times.

## Process ownership and Copy From

`CashAdvanceProcessTracker` and its hook/data types live in the CA feature. Document-specific wrappers retain their ordinary-module fallbacks. Stable stage identities separate release, liquidation, and settlement, even when CV/DV appears at two stages. Saved source resolution returns every authorized CA with the document's role and follows all combined-JV sources, including supported legacy voucher-number references scoped to the JV branch. Existing singular source endpoints remain compatible.

Copy From carries stable CA identifiers in local form context. Release voucher rows use the existing CA source identifier; reimbursements use their existing explicit marker; refund forms carry `cashAdvanceRefundId`; JV source rows carry CA context and can re-resolve it from persisted voucher usage after reload. Local JV process metadata is removed from API posting payloads. Clearing copied sources clears their tracker context. No copied draft counts as an effective posted transaction.

CV and DV use the CA-owned voucher summary for releases and reimbursements. The section header links to the CA ledger. Summary details and history use row separators; the release remainder is bold without a background fill. Amount calculations and history sources remain unchanged.

One document displays its number/module with a direct View link; multiple documents use the existing dropdown. Unsaved current documents display New with disabled unsaved reference entries alongside any existing documents. Multiple CA owners get a selector; valid selection is retained and removed selections fall back to the first source. Company/branch changes reset the selection context.

## Verification

Run `node --test scripts/test-cash-advance-process-flow.cjs scripts/test-cash-advance-accounting-entries.cjs scripts/test-cash-advance-type-account.cjs`. These assert reference cardinality, deduplication, copied IDs and roles, source removal/selection, timestamp conversions, draft/submission validation, import/payload preservation, rendered View balances/history, accounting tabs, and exclusion of local JV metadata from posting payloads.

Backend coverage includes the CA process-source and hour-liquidation suites plus the existing service, settlement, and accounting-entry suites. A read-only query against the migrated local database verified both new columns through the generated Prisma client. Live browser verification was unavailable because computer use was denied access to Chrome; source/component tests are not evidence of end-to-end posting or visual browser QA.
