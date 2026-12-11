# Revolving Fund known issues

Issue IDs K1–K13 from the initial investigation are preserved under their primary module owner. Cross-module comparisons remain with that finding; related modules link to it instead of duplicating the issue report. Findings are source-level unless a test is named; impact requiring HTTP/database/browser verification is labelled accordingly. No fix or new business rule was implemented.



## Related findings and verification limits

RF local risks: supplier-snapshot consumption rather than stable detail allocation; zero-net fallbacks; weaker server readiness than frontend every-row validation; active/disapproved usage predicates; audit timestamp versus posting. Raw-reference validation is owned by PCR K1/K6/K13 and RF-specific mixed-party/multi-supplier conflicts by RFR K2/K3. See `packages/src/products/books/agents/cash-disbursements/petty-cash-replenishment/known-issues.md` and `packages/src/products/books/agents/cash-disbursements/revolving-fund-replenishment/known-issues.md`. These findings also apply at the RF integration boundary; they are not resolved by relocating documentation.

No live API, real database/migration, lock contention, browser cycle, attachment upload, bank transaction or report render was exercised. Historical tests and current documentation validation are recorded in `packages/src/products/books/agents/cash-disbursements/processes/testing.md`.
