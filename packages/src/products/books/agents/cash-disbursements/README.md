# Cash Disbursement documentation

## Module documentation

Each module owns its architecture, frontend/backend behavior, persistence, API, rules, statuses, permissions, accounting, configuration, tests and issue/decision records.

| Module | Documentation |
| --- | --- |
| Cash Advance (CA) | [Module guide](cash-advance/README.md) |
| Petty Cash Voucher (PCV) | [Module guide](petty-cash-voucher/README.md) |
| Petty Cash Replenishment (PCR) | [Module guide](petty-cash-replenishment/README.md) |
| Revolving Fund (RF) | [Module guide](revolving-fund/README.md) |
| Revolving Fund Replenishment (RFR) | [Module guide](revolving-fund-replenishment/README.md) |
| Cash and Check Release (CCR) | [Module guide](cash-and-check-release.md) |
| PCF/RF Count Sheet (PRCS) | [Module guide](pcf-rf-count-sheet/README.md) |
| Request for Payment | [Module guide](request-for-payment/README.md) |

## Actual processes and system flows

[Process documentation](processes/README.md) keeps the operating procedure and the cross-module application flow separate for Cash Advance, Petty Cash and Revolving Fund. Each process has `process.md` (business work, participants, records and completion) and `workflows.md` (system events, states and module handoffs). Module `workflows.md` covers only its own lifecycle.

## Evidence conventions

Reviewed against source 10 November 2026. Unprefixed source paths are frontend-root relative; `gr8bookslite-backend/` means the sibling checkout. Inline paths avoid parent-directory Markdown traversal. Implemented behavior, retained requirements, unresolved contradictions and proposed improvements/tests are labelled separately. Existing historical decisions are retained under their owning modules.

No production code, schema or API changed. The earlier 54-suite/482-test passing runs and limitations are retained at [process verification](processes/testing.md); no live API/database/browser, migration, payment or report render was exercised. The Request for Payment guide joined this format on 25 November 2026.
