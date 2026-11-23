# Count Sheet known issues

Issue IDs K1–K13 from the initial investigation are preserved under their primary module owner. Cross-module comparisons remain with that finding; related modules link to it instead of duplicating the issue report. Findings are source-level unless a test is named; impact requiring HTTP/database/browser verification is labelled accordingly. No fix or new business rule was implemented.

## K8 — Count Sheet “unreimbursed” is not outstanding balance

Both lookups require no replenishment relation at all. Cancelled/disapproved/deleted or partial replenishment can exclude a source. PCV lookup has no status filter; RF uses Saved/Closed. Neither is a company-branch/fund/custodian outstanding-balance query.

**Evidence:** `gr8bookslite-backend/src/books/cash-disbursement/count-sheet/count-sheet.service.ts` (`findUnreimbursedPcvs`, `findUnreimbursedRevolvingFunds`). Recommended tests: partial and cancelled replenishment, Draft/Cancelled PCV, source in another branch, both fund types.

## K9 — Count Sheet formula and lifecycle require a policy decision

Frontend/backend subtract voucher evidence from cash plus checks, then subtract authorized amount. This differs from a common imprest comparison that includes vouchers as supporting assets; the intended meaning is not documented well enough to change safely. Submitted is a string; service update/delete are not locked by status, and DTO status is not an enum.

**Source:** Count Sheet form, service create/update/delete and DTO. Recommended arithmetic test using cash 8,000 / checks 1,000 / vouchers 1,000 / authorized 10,000 -> implemented variance -2,000; separately define approved accounting expectation. Submission should not be assumed immutable or equivalent to approved count.

## Related findings and verification limits

See the other module issue registers through `packages/src/products/books/agents/cash-disbursement/README.md` for owned integration findings.

No live API, real database/migration, lock contention, browser cycle, attachment upload, bank transaction or report render was exercised. Historical tests and current documentation validation are recorded in `packages/src/products/books/agents/cash-disbursement/processes/testing.md`.
