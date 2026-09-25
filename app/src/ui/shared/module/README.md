# Shared module UI

Shared module components are grouped by responsibility:

- `actions/` — module action buttons, menus, and draft/discard actions.
- `attachments/` — file drag/drop and transaction attachment UI.
- `data-display/` — statistics, summaries, search cards, and table sync state.
- `dialogs/` — drawers, import dialogs, resizable dialogs, history, and quick-add flows.
- `feedback/` — tooltips, info helpers, and status badges.
- `imports/` — import controls and import-table column helpers.
- `layout/` — module headers, preview pages, and not-found states.
- `module-data-entry/` — editable transaction data-entry tables.
- `module-table/` — reusable list/table infrastructure.
- `module-tabs/` — shared tab navigation.
- `transaction-layout/` — numbered transaction sections, reference tables, and approval/audit panels.

Keep new shared UI in the narrowest responsibility folder. Keep data fetching and business rules in module pages/hooks.
