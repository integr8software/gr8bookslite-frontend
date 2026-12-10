# Cash Advance known issues

Issue IDs K1–K13 from the initial investigation are preserved under their primary module owner. Cross-module comparisons remain with that finding; related modules link to it instead of duplicating the issue report. Findings are source-level unless a test is named; impact requiring HTTP/database/browser verification is labelled accordingly. No fix or new business rule was implemented.

## K4 — Authorization and branch checks differ by entry point

CA basic create/update/find-one service methods check company access but lack explicit owning-module CREATE/UPDATE/VIEW calls. Fund approval-history/audit/view methods are not uniform with list/detail VIEW checks. PCF/RF Count Sheet PCV lookup lacks the CS VIEW check present in RF lookup. Fund record find-one/edit/status paths commonly select company/ID without explicit user branch membership; branch validation often checks active unit, not membership.

**Evidence:** owning services and `gr8bookslite-backend/src/common/utils/module-permissions.util.ts`; CA settlement `advance` has an explicit branch-membership check.

**Impact:** local enforcement is incomplete/asymmetric. Exploitability depends on global guards and runtime user context, not proven here. Recommended HTTP tests include every auxiliary endpoint and foreign branch/company/permissions; use the module permissions guide.

## K10 — Attachment UI has no persistence contract

CA/PCV/PCR/RF/RFR forms hold attachment state. Inspected write DTOs/schema do not persist attachments; four fund/replenishment response adapters explicitly return empty attachment arrays.

**Test:** select attachment, save, reload, compare backend DTO. Expected durable attachment behavior needs a separate design/requirement; do not claim files are uploaded merely because preview shows them.

## K11 — Historical CA documentation and missing frontend test reference

Existing `docs/cash-advance-process-workflow.md` contains older liquidation-batch/interim/final descriptions mixed with later JV notes. Current code uses JV posting and derived readiness. JV source details now use relational storage; legacy JSON was removed by the inspected migrations. Preserve useful history but do not implement old proposals as current requirements.

The CA README previously cited `packages/src/products/books/services/cash-disbursements/cash-advance/CashAdvanceApi.test.ts`. That file is absent in this checkout as of review. The README now identifies that gap; no current frontend coverage is claimed from the historical reference. Existing UAT markdown is manual scenario documentation, not evidence of automated execution.

## K12 — Settlement restriction and historical overpayments

Each CA now has exactly one Advance Recipient (multi-employee rows were removed on 2026-11-18 and old development data was deleted by migration). Closed and multi-CA legacy sources still require careful attribution. Historical gross-based reimbursements may be greater than recalculated net outstanding; negative balances prevent readiness/closure rather than silently repairing posted journals.

**Evidence:** CA settlement `reserveCopiedSettlement`, `linkDocument`, `state`, settlement utility and specs. Recommended browser/database cases: multiemployee request through release/liquidation, ambiguous combined release, historical overpayment, close/reopen. Correct drafts by recopy/edit; posted corrections require reviewed accounting controls.

## Related findings and verification limits

See the other module issue registers through `packages/src/products/books/agents/cash-disbursements/README.md` for owned integration findings.

No live API, real database/migration, lock contention, browser cycle, attachment upload, bank transaction or report render was exercised. Historical tests and current documentation validation are recorded in `packages/src/products/books/agents/cash-disbursements/processes/testing.md`.

- 2026-11-23: No runnable frontend regression covers the Cash Advance Type account picker, the CV/DV Cash Advance Details account columns and type-label editing, or receipt account persistence. The `scripts/test-cash-advance-*.cjs` files cited elsewhere in these notes are absent from this checkout. Backend specs cover the API side.
