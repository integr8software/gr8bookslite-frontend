# Charts of Accounts Module Guide

Use this guide when working on the Charts of Accounts feature.

## Main Folders

- `packages/src/products/books/ui/financial-maintenance/charts-of-accounts/`
  React components for the screen.

- `packages/src/products/books/hooks/financial-maintenance/charts-of-accounts/`
  React state, drawer logic, filters, sorting, pagination, and save/delete flow.

- `packages/src/products/books/data/financial-maintenance/charts-of-accounts/`
  Default form values, account mappers, and pure tree helpers.

- `packages/src/products/books/services/financial-maintenance/charts-of-accounts/`
  Backend API calls, response mappers, and React Query keys for the live Chart of Accounts module.

- `packages/src/products/books/constants/financial-maintenance/charts-of-accounts/`
  Runtime values such as hrefs, nav labels, dropdown options, table columns, field definitions, and copy.

- `packages/src/products/books/types/financial-maintenance/charts-of-accounts/`
  TypeScript-only types for accounts, filters, form values, drawer modes, tabs, and sort keys.

## UI Files

- `ChartsOfAccountsListPage.tsx`
  Main page composer. Calls `useChartsOfAccounts()` and connects the header, filters, table, and drawer.

- `ChartsOfAccountsHeader.tsx`
  Top page section with title, helper text, Import, Export, and Add Account button.

- `ChartsOfAccountsFilters.tsx`
  Nav tabs, search input, and filter dropdowns.

- `ChartsOfAccountsTable.tsx`
  Table shell, sortable header, body switching, and pagination wiring.

- `ChartsOfAccountsTableRow.tsx`
  One account row with account details, expand control, badges, edit, and delete actions.

- `ChartsOfAccountsTableState.tsx`
  Table support states: pagination footer, loading skeleton rows, and empty row.

- `ChartsOfAccountsDrawer.tsx`
  Slide-in drawer. Owns drawer-local form state, active drawer tab, submit handling, and drawer layout.

- `ChartsOfAccountsForm.tsx`
  Form switchboard. Shows Account Information or Bank Details fields.

- `ChartsOfAccountsAccountFields.tsx`
  Account Information form fields.

- `ChartsOfAccountsBankFields.tsx`
  Bank Details form fields. Used when the account category is `Cash in Bank`.

- `ChartsOfAccountsControls.tsx`
  Shared small UI controls for this module, such as `Card`, `Button`, `Input`, `Select`, `Field`, `Badge`, `TypeBadge`, `Tabs`, and `joinClasses`.

## Hook

- `useChartsOfAccounts.ts`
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

- `ChartsOfAccountsData.ts`
  Friendly entry point that re-exports the smaller data files.

- `ChartsOfAccountsDefaults.ts`
  Empty/default form values such as `EmptyBankDetails` and `EmptyAccountFormValues`.

- `ChartsOfAccountsMappers.ts`
  Pure conversion helpers such as `accountToFormValues()`.

- `ChartsOfAccountsTree.ts`
  Pure tree helpers such as `flattenAccounts()`, `isSpecificAccount()`, and `moveOrReorderAccount()`.

## Services

- `ChartsOfAccountsApi.ts`
  Calls `/api/v1/maintenance/chart-of-accounts`, maps backend enum/field names to the existing UI model, and sends create/update/deactivate requests. The backend owns account code generation.

- `ChartsOfAccountsQueryKeys.ts`
  React Query keys for the COA tree.

## Constants

- `ChartsOfAccountsConstants.ts`
  Runtime values used by the app:
  - `ChartsOfAccountsHref`
  - account type options
  - status options
  - normal balance options
  - account category options
  - statement sections
  - `ChartsOfAccountsNavs`
  - drawer tabs
  - bank field definitions
  - table columns
  - badge variant classes

Use constants for values React renders or JavaScript reads at runtime.

## Types

- `ChartsOfAccountsTypes.ts`
  TypeScript-only rules and shapes:
  - `AccountType`
  - `NormalBalance`
  - `AccountStatus`
  - `StatementGroup`
  - `AccountCategory`
  - `BankDetails`
  - `BankDetailsKey`
  - `ChartAccount`
  - `ChartAccountFormValues`
  - `FlattenedChartAccount`
  - `FilterValue`
  - `ChartsOfAccountsDrawerMode`
  - `ChartsOfAccountsFormTab`
  - `AccountSortKey`
  - `SortDirection`

Use types to describe what values are allowed. Types do not exist at runtime after TypeScript compiles.

## Spreadsheet import

`ChartsOfAccountsImportDialog` follows the Disbursement Voucher detail workflow: paste or upload `.xlsx`, `.csv`, `.tsv`, or `.txt`; select an uploaded column for each account field, starting from rule-suggested matches; optionally press AI mapping assistant; save or apply a named mapping and uploaded rows; press Validate and preview; review row status and edit cells or Remove/Restore rows; then import. AI analysis through `POST /maintenance/chart-of-accounts/import/analyze` sends proposed headers only. Required columns are Account Name, Account Level, Account Type, Account Nature, and Statement Section. Parent Account is required for non-major rows and can refer to an existing account code or a unique earlier file row by title or Source Account Code. Source codes only identify hierarchy references; the create API generates new codes. Client validation checks required fields, enum values, lengths, duplicate titles, hierarchy (including removed parent rows), posting flags, and conditional bank fields. The normal create API remains the final authority. Rows save sequentially, so a server failure can leave earlier rows created; the UI reports partial progress.

The mapping panel shows required fields, Parent Account, and mapped optional fields. Hide field clears and removes an optional mapping; Add optional field restores it. Unmapped Currency defaults to `PHP`; Exchange Rate remains an optional numeric field. Unmapped Show in Reports defaults to Yes. Unmapped Posting Account defaults to Yes for `SPECIFIC` and No for other levels. The explicit values in a mapped column take precedence over these defaults.

After Validate and preview, the dialog switches to a full-height Chart of Accounts data grid. The upload and mapping controls are hidden until Back to mapping is chosen. The grid shows visible mapped fields and any hidden field that has a validation error. No. and Validation remain at the left, Action is the final sticky column, and compact cells use smaller text and 50-row pages. Invalid account levels show a short field error without a premature parent error.

## Simple Rule

- Data: records, defaults, and pure data helpers.
- Hooks: React state and behavior.
- Constants: runtime values that do not change.
- Types: TypeScript-only shapes and allowed values.
