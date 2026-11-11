# Count Sheet module workflow

The actual fund-count business activities are in the Petty Cash and Revolving Fund process guides under `packages/src/products/books/agents/cash-disbursement/processes/`.

```mermaid
flowchart TD
 A[Choose fund type and enter count] --> B[Server recomputes evidence totals]
 B --> C{Draft or Submitted}
 C -->|Draft| D[Temporary sheet number]
 C -->|Submitted| E[Final sheet number]
 D --> F[Reload edit or submit]
 E --> G[Review report and variance]
 G --> H[Separate investigation or accounting action]
```

Create/update persist denomination, check and voucher rows transactionally, retaining omitted arrays on partial update. Lookups select unreplenished records by relation presence, not remaining amount. Neither selecting a voucher nor submitting count consumes replenishment availability. Current Submitted edit/delete behavior is permissive as documented in statuses/known issues. No adjustment journal follows automatically.
