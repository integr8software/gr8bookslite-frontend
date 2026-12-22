# Data entry column widths

`ModuleDataEntry` columns fit their header, values and total by default. Column widths set in constants apply only until the table is measured, and to columns with `preserveWidth`.

- Fitted widths stay between 112px and 360px. Spare space is shared so the columns fill the panel.
- Widths do not change while the user types. They are measured again when focus leaves the table.
- A column the user resizes keeps that width. Tables using `useDataEntryTablePreferences` pass `manualWidthColumnIds`, so saved widths are kept too.
- Tables with `fitColumnsToContainer` keep their own fitting.
- Measuring lives in `ModuleDataEntryColumnFit.ts`, which double-click on a column edge also uses.
