# Shared module UI

Cross-product module controls live in `packages/src/shared/ui/modules/`:

- `screen-elements/` — headers, empty and preview states, summary and statistic cards, tabs, and attachment fields used across module screens.
- `action-controls/` — action buttons, menus, and draft/discard controls.
- `dialogs/` — drawers, import dialogs, history, and quick-add flows.
- `feedback/` — tooltips and status badges.
- `imports/` — import controls, file selection, and import-table column helpers.
- `record-list-tables/` — existing record list table, toolbar, export, pagination, and sync status controls, retained while its consumers migrate.

Keep data fetching and business rules in module pages and hooks. Place new shared UI in the narrowest existing folder.

Accounting-specific transaction screens and editable entry tables live in
`packages/src/products/books/ui/transaction-screen/` and
`packages/src/products/books/ui/editable-entry-tables/`.
