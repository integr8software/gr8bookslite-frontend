# Count Sheet testing

Existing `gr8bookslite-backend/src/books/cash-disbursement/count-sheet/count-sheet.service.spec.ts` asserts displayed temporary Sheet No and final number on submission. It was included in the original combined passing run; tests were not rerun for folder reorganization. Full commands/results: `packages/src/products/books/agents/cash-disbursement/processes/testing.md`.

## Recommended scenarios — not executed

| ID | Scenario | Expected checks / evidence |
| --- | --- | --- |
| CS01 | Both fund types count arithmetic | Server ignores supplied denomination amount and recomputes; implemented formula asserted separately from approved policy |
| CS02 | Partial/cancelled replenishment in lookup | Expose “none relation” behavior; do not mistake picker for outstanding balance |
| CS03 | Submitted edit/delete and status strings | Actual endpoint restrictions captured; approved lifecycle expectations separate |
| ALL01 | Permissions/company/branch | Each CRUD/status/history/audit/candidate endpoint; reserved role and destination-only permissions |
| ALL02 | Two concurrent transactions | Real PostgreSQL advisory-lock behavior, stale candidate, rollback; no duplicate source consumption |
| ALL03 | Save and reload attachments | Demonstrate missing persistence contract; no false upload success |
| ALL04 | Preview/report and audit | Supplier details/remarks/IDs and cash totals preserved; rendered layouts manually reviewed |

Also assert create/partial-update arithmetic parity, denomination recomputation, zero/negative inputs, signatory/print/custom report equivalence and both fund types. Existing numbering tests are not coverage of count eligibility, formula policy, authorization or real cash accuracy.
