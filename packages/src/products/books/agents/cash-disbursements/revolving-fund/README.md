# Revolving Fund (RF)

This module records supplier expense/tax/cash evidence. Its Saved state makes evidence eligible for Revolving Fund Replenishment; it is not a posted payment or a persistent fund-balance engine.

[Architecture](architecture.md) · [Database](database.md) · [API](api.md) · [Business rules](business-rules.md) · [Workflows](workflows.md) · [Statuses](statuses.md) · [Permissions](permissions.md) · [Accounting](accounting.md) · [Configuration](configuration.md) · [Testing](testing.md) · [Decisions](decisions.md) · [Known issues](known-issues.md)

The actual business procedure is `packages/src/products/books/agents/cash-disbursements/processes/revolving-fund/process.md`. The cross-module system flow is `packages/src/products/books/agents/cash-disbursements/processes/revolving-fund/workflows.md`. [Module workflow](workflows.md) covers only this module's events and lifecycle.

Reviewed against source on 10 November 2026. Source references are frontend-root relative; `gr8bookslite-backend/` identifies the sibling checkout. Implemented behavior, unresolved inconsistencies and proposed tests are labelled separately. No production behavior changed.
