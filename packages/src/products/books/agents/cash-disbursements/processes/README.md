# Business processes and system flows

Each process has two documents with different purposes.

| Process | Actual business procedure | System flow |
| --- | --- | --- |
| Cash Advance | [Process](cash-advance/process.md): request funding, account for spending, return/reimburse and reconcile | [Workflow](cash-advance/workflows.md): CA/CV/DV/JV/receipt events and handoffs |
| Petty Cash | [Process](petty-cash/process.md): capture spending evidence, prepare/pay replenishment and count | [Workflow](petty-cash/workflows.md): PCV/PCR/CV/DV/CS interactions |
| Revolving Fund | [Process](revolving-fund/process.md): capture fund expenditure, prepare/pay replenishment and count | [Workflow](revolving-fund/workflows.md): RF/RFR/CV/DV/CS interactions |

The business procedure explains purpose, participants, prerequisites, actions, records, handoffs and completion evidence. It does not treat a diagram or status badge as the actual operation. Workflow documents explain application events, state/readiness, attribution, branches and failure paths. Module architecture/API/schema/rules belong in their module folders, indexed at `packages/src/products/books/agents/cash-disbursements/README.md`.

A count can also start from the AI Assistant's own **PCF/RF Count Sheet** choice, outside both processes. See `packages/src/products/books/agents/cash-disbursements/pcf-rf-count-sheet/workflows.md`.

[Cross-process verification and UAT](testing.md) retains the original test-run record and scenarios. Proposed operational controls are labelled; unverified business policy is not inferred from existing code.
