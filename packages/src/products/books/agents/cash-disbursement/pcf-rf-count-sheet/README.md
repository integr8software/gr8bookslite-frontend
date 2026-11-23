# Count Sheet (CS)

Count Sheet records physical cash/check counts, voucher evidence, authorized amount and over/short for PETTY_CASH and REVOLVING_FUND. It does not replenish funds, reserve source amounts, clear CA or post adjustments.

[Architecture](architecture.md) · [Database](database.md) · [API](api.md) · [Business rules](business-rules.md) · [Workflows](workflows.md) · [Statuses](statuses.md) · [Permissions](permissions.md) · [Accounting](accounting.md) · [Configuration](configuration.md) · [Testing](testing.md) · [Decisions](decisions.md) · [Known issues](known-issues.md)

Read the business procedure under `packages/src/products/books/agents/cash-disbursement/processes/petty-cash/process.md` or `packages/src/products/books/agents/cash-disbursement/processes/revolving-fund/process.md`. This module owns count data/lifecycle; replenishment and payment are separate modules. Reviewed against source 10 November 2026.
