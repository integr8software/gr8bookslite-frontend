# Revolving Fund Replenishment known issues

Issue IDs K1–K13 from the initial investigation are preserved under their primary module owner. Cross-module comparisons remain with that finding; related modules link to it instead of duplicating the issue report. Findings are source-level unless a test is named; impact requiring HTTP/database/browser verification is labelled accordingly. No fix or new business rule was implemented.

## K2 — RF multi-supplier flattening conflicts with duplicate-prefix guard

RFR API mapper emits one row per supplier with the same RF number. Backend `assertUniqueRevolvingFundNumbers` rejects duplicate `RF:` strings before aggregate source validation. Canonical prefixed two-supplier input therefore fails even though the frontend models multiple supplier details. Raw input bypasses the guard as K1 describes.

**Source:** `packages/src/products/books/services/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentApi.ts` (`mapRevolvingFundReplenishmentFormValuesToCreateDto`); `gr8bookslite-backend/src/books/cash-disbursements/revolving-fund-replenishment/revolving-fund-replenishment.service.ts`.

**Decision needed:** source-selection uniqueness versus legitimate supplier-detail repetition. Do not assume RF should adopt PCR's deliberately tested repeated-PCV rule without approval. Recommended whole-flow regression: one RF, two suppliers, one selected source, save/reload/pay preserving both. No existing test was found asserting that complete path.

## K3 — Mixed RF custodians allowed by UI, rejected by canonical validation

RFR action hook sets `allowMixedParties: true`; canonical backend RF source validation requires every source's party to match the RFR header. Raw reference handling can hide the mismatch.

**Evidence:** RFR `useRevolvingFundReplenishmentActionPage.ts` and backend `validateRevolvingFundSourceDetails`. PCR differs: mixed PCV source parties are intentionally allowed by its backend test.

**Decision/test:** specify allowed RF/RFR party relationship, then test two sources with different custodians through the actual mapper/API. Do not silently impose or remove a same-party business rule.

## Related findings and verification limits

PCR owns the paired raw PCV/RF validation gap, direct-approval/audit parity and final-approval/rate/concurrency issues (K1/K6/K13): `packages/src/products/books/agents/cash-disbursements/petty-cash-replenishment/known-issues.md`. PCV owns readiness/usage predicate comparisons (K5/K7). CA owns authorization/attachment findings (K4/K10).

No live API, real database/migration, lock contention, browser cycle, attachment upload, bank transaction or report render was exercised. Historical tests and current documentation validation are recorded in `packages/src/products/books/agents/cash-disbursements/processes/testing.md`.
