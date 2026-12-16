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
  - backend save, deactivate and delete handlers

The drawer is controlled here through `drawerAccount`, `isDrawerOpen`, `openAddDrawer`, `openEditDrawer`, and `closeDrawer`.

## Data Files

- `ChartOfAccountsData.ts`
  Friendly entry point that re-exports the smaller data files.

- `ChartOfAccountsDefaults.ts`
  Empty/default form values such as `EmptyAccountFormValues`.

- `ChartOfAccountsMappers.ts`
  Pure conversion helpers such as `accountToFormValues()`.

- `ChartOfAccountsTree.ts`
  Pure tree helpers such as `flattenAccounts()`, `isSpecificAccount()`, and `moveOrReorderAccount()`. `isSpecificAccount()` checks `accountLevel`, not a `000` code suffix, because custom formats and uploaded codes do not follow it.

- `ChartOfAccountsCodeFormat.ts`
  The code format from Module Settings: `DefaultChartOfAccountsSettings` (same as the backend), `toChartOfAccountsSettings()`, `formatAccountCode()` (display separator), `isCodeEditable()` and `getSampleAccountCode()`.

## Services

- `ChartOfAccountsApi.ts`
  Calls `/api/v1/financial-setup/chart-of-accounts`, maps backend enum/field names to the existing UI model, and sends create/update/deactivate/delete requests. The backend owns account code generation and validation. `FetchNextChartAccountCode` sends `accountType` and `subGroupName`, and `DeleteChartAccount` calls `DELETE /:id` through `ApiClient`; neither is in the generated client yet, so regenerate Orval and switch them when the backend contract is published.

- `ChartOfAccountsQueryKeys.ts`
  React Query keys for the COA tree.

## Code format and delete (decision 2026-12-12)

- Module Settings > Chart of Accounts (`ChartOfAccountsSettingsPanel.tsx`) edits the format: code mode, digits per level, Major Account numbers per type, Sub Account 1 sub-groups, display separator, numbering step, gap reuse and code override. `getChartOfAccountsSettingsError` (validations) mirrors the backend checks; the backend also refuses a format that existing codes break.
- The drawer reads the format with `useChartAccountCodeSettings`. The code field is read-only unless the code mode is `CUSTOM` or override is allowed; `getTypedAccountCodeError` checks a typed `STRUCTURED` code's length. A Sub Account 1 shows a Sub-group select when the type has sub-groups. `getAvailableAccountLevels` skips levels with 0 digits and offers every lower used sub level, so a level may be skipped as in the standard chart (decision 2026-12-15, mirrors the backend `getAllowedChildLevels`).
- The row Delete action (needs `COA:update`, like deactivate) is a soft delete. The backend refuses an account with children, transactions or links and its message is shown in the toast.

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

## Accounting Setup

Accounting Setup (`/books/accounting-setup`) creates the first Chart of Accounts. It is its own Books area: see `packages/src/products/books/agents/accounting-setup/AccountingSetupAgent.md`.

## Simple Rule

- Data: records, defaults, and pure data helpers.
- Hooks: React state and behavior.
- Constants: runtime values that do not change.
- Types: TypeScript-only shapes and allowed values.
