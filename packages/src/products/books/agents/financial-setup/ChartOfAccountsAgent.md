# Chart of Accounts Module Guide

Use this guide when working on the Chart of Accounts feature.

## Main Folders

- `packages/src/products/books/ui/financial-setup/chart-of-accounts/`
  React components for the screen.

- `packages/src/products/books/hooks/financial-setup/chart-of-accounts/`
  React state, drawer logic, filters, sorting, pagination, and save/delete flow.

- `packages/src/products/books/data/financial-setup/chart-of-accounts/`
  Default form values, account mappers, and pure tree helpers.

- `packages/src/products/books/services/financial-setup/chart-of-accounts/`
  Backend API calls, response mappers, and React Query keys for the live Chart of Accounts module.

- `packages/src/products/books/constants/financial-setup/chart-of-accounts/`
  Runtime values such as hrefs, nav labels, dropdown options, table columns, field definitions, and copy.

- `packages/src/products/books/types/financial-setup/chart-of-accounts/`
  TypeScript-only types for accounts, filters, form values, drawer modes, tabs, and sort keys.

## UI Files

- `ChartOfAccountsListPage.tsx`
  Main page composer. Calls `useChartOfAccounts()` and connects the header, filters, table, and drawer.

- `ChartOfAccountsHeader.tsx`
  Top page section with title, helper text, Import, Export, and Add Account button.

- `ChartOfAccountsFilters.tsx`
  Nav tabs, search input, and filter dropdowns.

- `ChartOfAccountsTable.tsx`
  Table shell, sortable header, body switching, and pagination wiring.

- `ChartOfAccountsTableRow.tsx`
  One account row with account details, expand control, badges, edit, and delete actions.

- `ChartOfAccountsTableState.tsx`
  Table support states: pagination footer, loading skeleton rows, and empty row.

- `ChartOfAccountsDrawer.tsx`
  Slide-in drawer. Owns drawer-local form state, submit handling, and drawer layout.

- `ChartOfAccountsForm.tsx`
  Form wrapper around the Account Information fields. COA has no Bank Details tab (removed 2026-12-09). Bank Accounts selects its chart account instead.

- `ChartOfAccountsAccountFields.tsx`
  Account Information form fields.

- `ChartOfAccountsControls.tsx`
  Shared small UI controls for this module, such as `Card`, `Button`, `Input`, `Select`, `Field`, `Badge`, `TypeBadge`, `Tabs`, and `joinClasses`.

## Hook

- `useChartOfAccounts.ts`
  Owns feature behavior:
  - backend Chart of Accounts tree query
  - expanded tree ids
  - active nav
  - search and filters
  - sorting
  - pagination
  - loading and mutation state
  - drawer open/close state
  - selected drawer account
  - backend save and deactivate handlers

The drawer is controlled here through `drawerAccount`, `isDrawerOpen`, `openAddDrawer`, `openEditDrawer`, and `closeDrawer`.

## Data Files

- `ChartOfAccountsData.ts`
  Friendly entry point that re-exports the smaller data files.

- `ChartOfAccountsDefaults.ts`
  Empty/default form values such as `EmptyAccountFormValues`.

- `ChartOfAccountsMappers.ts`
  Pure conversion helpers such as `accountToFormValues()`.

- `ChartOfAccountsTree.ts`
  Pure tree helpers such as `flattenAccounts()`, `isSpecificAccount()`, and `moveOrReorderAccount()`.

## Services

- `ChartOfAccountsApi.ts`
  Calls `/api/v1/financial-setup/chart-of-accounts`, maps backend enum/field names to the existing UI model, and sends create/update/deactivate requests. The backend owns account code generation.

- `ChartOfAccountsQueryKeys.ts`
  React Query keys for the COA tree.

## Constants

- `ChartOfAccountsConstants.ts`
  Runtime values used by the app:
  - `ChartOfAccountsHref`
  - account type options
  - status options
  - normal balance options
  - account category options
  - statement sections
  - `ChartOfAccountsNavs`
  - drawer tabs
  - bank field definitions
  - table columns
  - badge variant classes

Use constants for values React renders or JavaScript reads at runtime.

## Types

- `ChartOfAccountsTypes.ts`
  TypeScript-only rules and shapes:
  - `AccountType`
  - `NormalBalance`
  - `AccountStatus`
  - `StatementGroup`
  - `AccountCategory`
  - `ChartAccount`
  - `ChartAccountFormValues`
  - `FlattenedChartAccount`
  - `FilterValue`
  - `ChartOfAccountsDrawerMode`
  - `ChartOfAccountsFormTab`
  - `AccountSortKey`
  - `SortDirection`

Use types to describe what values are allowed. Types do not exist at runtime after TypeScript compiles.

## Spreadsheet import

`ChartsOfAccountsImportDialog` accepts `.xlsx`, `.csv`, `.tsv`, and `.txt` files or pasted rows, reviews suggested header mappings, optionally calls the AI mapping assistant, and validates rows before import. Local header suggestions cover exact labels, abbreviations, reordered wording, and small typos. AccountCode maps to Account Code, AccountTitle to Account Name, AccountGroup to Account Level, Class to Posting Account, and Type to Account Type. Common headers such as GL Acct Name and Stmt Sec map to Account Name and Statement Section. Imported Account Type and Statement Section values accept exact, shortened, close-spelling, and embedded-word variants when only one canonical choice matches; unrecognized or blank Account Type values inherit the previous retained row type, while the first unresolved type remains for review. Account Name preserves its words while collapsing spreadsheet whitespace. AccountGroup values such as Main Account (Sub Account 1), Account Sub Type, Category, Sub Category, and Sub Account resolve to the maintained levels; ordered grouping rows fill blank Parent Account cells even when a Parent Account column is mapped. Parent inference prefers the deepest earlier uploaded grouping row whose account code is an ancestor of the child code. Intermediate grouping levels may be absent (for example, a SUB3 under SUB1); A Specific account with no matching earlier Sub account inherits its preceding same-type Major, including Balance Sheet accounts. A matching Sub account remains the preferred parent. Required mapped columns are Account Code, Account Name and Account Type. Account Level remains visible in mapping and preview but is optional: blank or unmapped levels are inferred from seven or ten digit account codes, posting flags, and explicit parent references; ambiguous rows stay open for review. Parent Account remains conditionally required for non-major rows. Uploaded account codes are saved as the replacement chart's account codes. Later rows with a duplicate Account Code or Account Name (ignoring case and extra spacing) are skipped; the first account is retained and child parent references to skipped rows are redirected to it. Account Nature and Statement Section default from Account Type as in Add Account, while explicit mapped values remain editable. Client validation checks required fields, enum values, lengths, duplicate titles, parent type and level, and posting flags. Bank Details fields are absent because Bank Accounts now owns those records. Rows save in one backend transaction; a failure leaves the previous chart intact.

The mapping panel shows required fields, Parent Account, Account Nature, Statement Section, Status, and mapped optional fields. Hide field clears and removes an optional mapping; Add optional field restores it. Unmapped Status defaults to Active and Show in Reports to Yes. Posting Account defaults to Yes for `SPECIFIC` and No for other levels. The explicit values in a mapped column take precedence over these defaults.

After Validate and preview, the dialog switches to a compact import grid with a purple sticky header, Balance Sheet and Income Statement tabs, one scrollable list per tab, row selection, editable cells, Add Row, and Remove Selected controls. Account Name remains fixed during horizontal scrolling; the final Action column retains Remove/Restore. Preview validation uses uploaded rows only, including parent order, type, level, required fields, and duplicates within the upload. It does not compare against the maintained chart. Import sends all included rows to the atomic COA replacement API; the old chart and directly linked setup records are saved as a restore point. Linked transactions or other records that cannot be safely removed block replacement before any change. The COA header offers Restore previous chart while the latest backup remains available. Invalid rows show field-specific messages below the row.

The browser sends the import to the same-origin backend proxy. Its server-side URL builder must avoid repeating `/api/v1` when the configured backend base URL already includes that prefix; otherwise the API returns `Cannot POST /api/v1/api/v1/...` before the replacement controller runs. The regression test is `packages/src/shared/services/api/ApiUrl.test.mjs`.

## Simple Rule

- Data: records, defaults, and pure data helpers.
- Hooks: React state and behavior.
- Constants: runtime values that do not change.
- Types: TypeScript-only shapes and allowed values.
