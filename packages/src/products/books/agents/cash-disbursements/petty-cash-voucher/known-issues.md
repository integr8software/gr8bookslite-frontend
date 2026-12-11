# Petty Cash Voucher known issues

Issue IDs K1–K13 from the initial investigation are preserved under their primary module owner. Cross-module comparisons remain with that finding; related modules link to it instead of duplicating the issue report. Findings are source-level unless a test is named; impact requiring HTTP/database/browser verification is labelled accordingly. No fix or new business rule was implemented.

## K5 — UI validation, DTO acceptance, and readiness differ

PCV/RF frontend requires every submitted item complete; backend readiness requires only one supplier/gross-positive detail and positive header total. PCR/RFR similarly have stronger per-entry UI checks than backend readiness. Many detail numeric fields are optional and supplied tax components are persisted with fallbacks, rather than independently recomputed and reconciled server-side.

**Evidence:** feature `*Validation.ts`, backend `assert*Ready`, detail DTOs and `createDetails`. Test direct API with one valid and one incomplete row, inconsistent gross/net/tax, zero/negative values and mismatched header totals. Do not assert current server enforces every frontend rule.

## K7 — Consumption and protected usage use different status sets

Availability excludes disapproved/cancelled/deleted consumption. PCV/RF and PCR/RFR protected status changes commonly consider any noncancelled, nondeleted downstream document, including Disapproved. A source can therefore show available amount while correction remains blocked.

**Evidence:** `get*ConsumedAmounts` versus `assertStatusChangeAllowedWhenUsed` in the owning services/copy-source services. Test and display the actual blocking document. Decide any business-rule change separately; do not collapse predicates for convenience.

## K14 — VAT rate and inclusion fixed in the shared line calculation (25 November 2026)

**Current Implementation.** The line calculation PCV shares with Request for Payment (`packages/src/products/books/data/cash-disbursements/petty-cash-voucher/DisbursementLineTaxData.ts`) no longer reads the digit in a VAT code name as a rate. It also treats VAT as included at any rate above zero. Zero-rated codes `V2` and `V6` now give 0 VAT instead of 2% and 6%.

The PCV backend saves the amounts the screen sends, and PCV recalculates lines when a record is opened. So a PCV saved earlier with V2 or V6 shows 0 VAT when reopened, and saves the corrected figures if it is saved again. Details: `packages/src/products/books/agents/cash-disbursements/request-for-payment/known-issues.md` (K1).

## Related findings and verification limits

PCR owns the raw PCV reference gap (K1), direct-approval/audit parity (K6), and remaining allocation/rate/concurrency questions (K13). See `packages/src/products/books/agents/cash-disbursements/petty-cash-replenishment/known-issues.md`. CA owns the cross-module authorization audit and attachment finding (K4/K10).

No live API, real database/migration, lock contention, browser cycle, attachment upload, bank transaction or report render was exercised. Historical tests and current documentation validation are recorded in `packages/src/products/books/agents/cash-disbursements/processes/testing.md`.
