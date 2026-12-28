# Data entry column visibility

A column hidden in Add or Edit stays hidden in View, and the choice is kept after a reload.

- Use `usePersistedColumnVisibility(tableKey, defaultVisibleColumnIds)` from `packages/src/shared/hooks/module/usePersistedColumnVisibility.ts` instead of `useState` for the visible columns of a `ModuleDataEntry` table. Use the same `tableKey` in every mode.
- Only the columns the user showed or hid are saved, in the browser's local storage. Other columns follow the table's defaults, so View can have different defaults and new columns appear normally. Reset clears the choices.
- Columns that appear when a document has data (discount, delivery receipt) belong in the defaults passed to the hook. A user's choice to hide them wins.
- EWT columns in Sales Order and Sales Quotation follow the document and are not saved, because hiding them there clears the EWT values.
- Tables that also save column order, widths and labels use `useDataEntryTablePreferences`.
