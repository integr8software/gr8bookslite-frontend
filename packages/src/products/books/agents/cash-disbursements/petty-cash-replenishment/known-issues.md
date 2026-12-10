# Petty Cash Replenishment known issues

Issue IDs K1–K13 from the initial investigation are preserved under their primary module owner. Cross-module comparisons remain with that finding; related modules link to it instead of duplicating the issue report. Findings are source-level unless a test is named; impact requiring HTTP/database/browser verification is labelled accordingly. No fix or new business rule was implemented.

## K1 — Raw PCV/RF references skip allocation validation

**Confirmed control-flow mismatch.** PCR/RFR action hooks copy raw `record.transactionNo` into `pettyCashNo`/`revolvingFundNo`. Their API mappers forward the value unchanged. Backend source validators collect only `PCV:`/`RF:` prefixed references, returning without checks when there are none. Detail creation can nevertheless resolve the raw number into a source FK.

**Consequence inferred from those paths:** normal unprefixed copy payloads can skip source status/branch/currency/amount checks and source allocation locks. RFR additionally skips canonical party/duplicate checks. This was not reproduced against a live API/database.

**Evidence:** `packages/src/products/books/hooks/cash-disbursements/petty-cash-replenishment/usePettyCashReplenishmentActionPage.ts` (`copyFromPettyCash`); corresponding RFR hook (`copyFromRevolvingFund`); each `services/.../*Api.ts` mapper; backend PCR `getPettyCashSourceDetailAmounts`/`validatePettyCashSourceDetails`, RFR `getRevolvingFundSourceDetailAmounts`/`validateRevolvingFundSourceDetails`/`assertUniqueRevolvingFundNumbers`, and both `createDetails` methods under `gr8bookslite-backend/src/books/cash-disbursements/`.

**Recommended regression:** exact frontend copy -> DTO -> backend flow for raw and prefixed references, with exhausted, cancelled, wrong branch/currency and concurrent sources. Expected safety invariant: linked-source writes enforce availability regardless of display/reference spelling. A prefix-only fix is insufficient because of K2/K3. No implementation change was made.

## K6 — Direct approval and audit fields are not uniform

The four fund services normalize For Approval when no workflow exists, but their direct `SAVED` paths do not carry CA's explicit direct-approval-with-workflow rejection. Approval Management sets `postedAt` for PCV/PCR/RF/RFR even though they are not journal-backed source transactions. Direct Saved helpers generally set approved audit fields only. PCR/RF/RFR posted-audit guards can then block nominal Saved-to-For-Approval, while PCV permits it.

**Evidence:** service `resolveApprovalAwareSubmissionStatus`, `getPostedAuditData`, `assertTransactionStatusChange`; Approval Management `getApprovedSourceTransactionData`. Recommended tests: caller with module UPDATE but no approver role, configured workflow, direct Saved create/update/status; compare timestamps and transitions. Do not equate posted audit timestamp with GL posting.

Create DTOs expose the full persisted status enum and update DTOs reuse those fields. Inspected create/Draft-edit paths do not uniformly invoke the dedicated status transition table; non-submission states can also skip readiness checks. Test direct Closed/Cancelled/Disapproved create/edit payloads, including CA Closed without settlement reconciliation. The supported UI workflow and dedicated close endpoint must not be described as proof that every write path enforces the same lifecycle.

## K13 — Remaining financial and concurrency verification

Replenishment validators compare currency codes but not source/destination rate equality; zero-net `|| gross` fallbacks may treat a valid zero as absent; picker consumption can match supplier snapshots rather than stable detail IDs; generated-row exclusion includes hardcoded account-title heuristics. Source candidate counts can include rows later removed by availability filtering.

Final Approval Management explicitly revalidates CA settlement links, but no equivalent call to the PCR/RFR copy-source validators was found there. Source validity can change between preparation and approval. Existing guards mitigate many normal changes; full parity/race behavior remains unproven.

Recommended tests: same-currency/different-rate, zero cash, renamed supplier/account, partial source detail consumption, paged exhausted candidates, source change between draft and final approval, and two concurrent database transactions. Mock tests cannot certify those guarantees.

## Related findings and verification limits

PCV owns UI/backend readiness differences and usage-versus-consumption status predicates (K5/K7). See `packages/src/products/books/agents/cash-disbursements/petty-cash-voucher/known-issues.md`. RFR owns RF-specific party/duplicate-source conflicts (K2/K3). CA owns authorization/attachment findings (K4/K10).

No live API, real database/migration, lock contention, browser cycle, attachment upload, bank transaction or report render was exercised. Historical tests and current documentation validation are recorded in `packages/src/products/books/agents/cash-disbursements/processes/testing.md`.
