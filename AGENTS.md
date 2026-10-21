<!-- BEGIN:nextjs-agent-rules -->

# Next.js Note

This project uses a newer Next.js version. Before changing framework APIs,
routes, layouts, or server/client boundaries, check the relevant guide in
`node_modules/next/dist/docs/`.

<!-- END:nextjs-agent-rules -->

# Project Structure

Use a product-first pnpm workspace with one Next.js app at the repository root.
Routes stay thin and import UI from the owning workspace package.

```txt
app/
  (platform)/
    (auth)/
    (auth-callback)/
    workspace/
    master/
    account/
    billing/
    onboarding/
  (public)/
  books/
    <domain>/<feature>/
      page.tsx
      add/page.tsx
      edit/[recordId]/page.tsx
      view/[recordId]/page.tsx
  crm/
  payroll/
packages/
  books/src/{ui,hooks,data,types,constants,services,validations}/
  crm/src/{ui,hooks,data,types,constants,services,validations}/
  payroll/src/{ui,hooks,data,types,constants,services,validations}/
  platform/src/{agents,constants,data,hooks,services,types,ui,validations}/
  shared/src/{ui,hooks,data,types,constants,services,utils,generated}/
  public-site/src/
```

Feature files are grouped by product first, then by concern:

```txt
packages/books/src/ui/<domain>/<feature>/          # React components only
packages/books/src/hooks/<domain>/<feature>/       # state, orchestration, stores
packages/books/src/data/<domain>/<feature>/        # mock data, defaults, mappers
packages/books/src/types/<domain>/<feature>/       # TypeScript-only types
packages/books/src/constants/<domain>/<feature>/   # hrefs, options, table config
packages/books/src/validations/<domain>/<feature>/ # Zod schemas and validators
packages/books/src/services/<domain>/<feature>/    # API/server/query helpers
packages/shared/src/utils/                         # shared pure formatting/normalization helpers
```

Top-level areas follow the same split, for example:

```txt
packages/platform/src/ui/auth/             packages/platform/src/validations/auth/
packages/platform/src/ui/billing/          packages/platform/src/validations/billing/
packages/platform/src/ui/onboarding/       packages/platform/src/validations/onboarding/
packages/public-site/src/pricing/ui/    packages/public-site/src/pricing/validations/
packages/shared/src/ui/                packages/shared/src/validations/
```

# Module Rules

When creating or refactoring a module:

- Do not put hooks, constants, data, types, or validation inside a `ui/` folder.
- Do not put validation in hooks or data. Put it in the owner's `validations/` folder.
- Put generic, side-effect-free helpers reused across unrelated modules in
  `packages/shared/src/utils/`.
- Keep feature-specific business rules and mappers in their feature's `data`,
  `services`, or `validations` folder. Do not move them to `utils` merely
  because they are functions.
- Do not put React hooks, API calls, browser storage, application state, or
  validation rules in `packages/shared/src/utils/`.
- Use Zod for validation when adding new validation logic.
- Keep route files thin.
- Use `/add`, `/edit/[recordId]`, and `/view/[recordId]`. Never use `/add/new`.
- Use clear file names such as `PurchaseRequestListPage.tsx`,
  `PurchaseRequestFormPage.tsx`, `PurchaseRequestDetailsPanel.tsx`, and
  `PurchaseRequestTableRow.tsx`.
- Avoid generic new module files named `Main.tsx`, `Action.tsx`, or `index.ts`.

## Module Identity And Navigation

Every feature module has one canonical identity. Keep these in sync whenever a
module is created, renamed, moved, or removed:

- Route folder: `app/books/<domain>/<feature>/`.
- Source folders: `packages/books/src/{ui,hooks,data,types,constants,validations,services}/<domain>/<feature>/`.
- Route constant: `FeatureHref` in
  `packages/books/src/constants/<domain>/<feature>/FeatureConstants.ts`.
- Frontend catalog: `MODULE_ROUTE_MAP`, `MainModuleCatalogHelperText`, and
  `MainModuleCatalogSections` in
  `packages/books/src/data/navigation/ModuleCatalogData.ts`.
- Sidebar/auth adapter behavior in
  `packages/platform/src/data/app-shell/main-layout/sidebar/UserModuleNavigationAdapter.ts`
  when backend module codes or saved sidebar payloads can be stale.
- Help, tutorial, spotlight, search, and map docs that reference the module path
  or label, especially `FRONTEND_MAP.md` and `packages/shared/src/data/help/`.

Do not leave old route folders or old feature source folders after a module
rename. Search for the old feature slug, old display label, old module key, and
old module code before finishing.

For module renames, preserve user navigation by adding a narrow compatibility
mapping when old backend/sidebar payloads may still exist. Legacy module codes,
keys, or slugs should resolve to the new canonical route only for as long as
the transition needs it.

Use the final product/module name in UI labels. Use implementation terms only
when the business concept needs them.

Route files should look like:

```tsx
import { FeatureListPage } from "@gr8books/books/ui/<domain>/<feature>/FeatureListPage";

export default function Page() {
  return <FeatureListPage />;
}
```

Add/edit/view route files should import the form page:

```tsx
import { FeatureFormPage } from "@gr8books/books/ui/<domain>/<feature>/FeatureFormPage";

export default function Page() {
  return <FeatureFormPage />;
}
```

# Path Aliases

- Use the `@/` path alias for app imports instead of deep relative paths when
  importing across route, source, or shared module folders.

# Recommended Module Files

```txt
packages/books/src/ui/<domain>/<feature>/
  FeatureListPage.tsx
  FeatureFormPage.tsx
  FeatureTable.tsx
  FeatureTableRow.tsx
  FeatureRecordActions.tsx
  FeatureDetailsPanel.tsx
  FeatureDataEntryTable.tsx
  FeatureItemsTable.tsx
  FeatureNotFound.tsx

packages/books/src/hooks/<domain>/<feature>/
  useFeature.ts
  useFeatureListPage.ts
  useFeatureFormPage.ts

packages/books/src/data/<domain>/<feature>/
  FeatureData.ts

packages/books/src/types/<domain>/<feature>/
  FeatureTypes.ts

packages/books/src/constants/<domain>/<feature>/
  FeatureConstants.ts

packages/books/src/validations/<domain>/<feature>/
  FeatureValidation.ts
```

# Shared Module UI

Use the shared module UI for list pages.

- Use `packages/shared/src/ui/modules/screen-elements/ModuleHeader.tsx` for module page headers.
- Use App Dialog when Activating/Deactivating Data.
- Use `packages/shared/src/ui/modules/screen-elements/ModuleStatisticCards.tsx` for list-page
  statistic cards. For the standard pattern: a `ModuleHeader`, a
  `ModuleStatisticCards` block, then the module table.
- Existing table-based module lists use
  `packages/shared/src/ui/modules/record-list-tables/ModuleTable.tsx` while their consumers
  migrate. Avoid adding new dependencies on this retiring table shell.
- Use `packages/shared/src/ui/modules/feedback/ModuleTooltip.tsx` on icon-only controls that
  do not have visible labels. This also applies responsively when labels are
  hidden on smaller screens.
- Build TanStack table instances in feature hooks, not in UI components.
- Keep table columns, pagination storage keys, hrefs, and option lists in
  constants.
- Keep row cells in `FeatureTableRow.tsx`.
- Keep row action buttons in `FeatureRecordActions.tsx` when actions are
  reused or non-trivial.
- Prefer `ModuleStatisticCards` over custom summary cards for common counts, status
  totals, and dashboard-style module facts. Keep metric labels short, values
  derived from feature state, and helper text concise.

Use `ModuleTable` for dense record lists with sorting, pagination, filtering,
or scan-heavy data. Use cards/lists only when records are naturally low-density.

# Transaction Data Entry Tables

Some transaction modules have editable line, item, or accounting entry grids.
For spreadsheet-like data entry, use the shared Data Entry UI instead of a
custom table:

- Use `packages/books/src/ui/editable-entry-tables/ModuleDataEntry.tsx` and its
  exported types for editable transaction rows.
- Keep feature-specific entry-table components in
  `packages/books/src/ui/<domain>/<feature>/FeatureDataEntryTable.tsx` or
  `FeatureItemsTable.tsx`.
- Keep Data Entry column definitions, visible-column options, add-column
  options, export options, and row default values outside the UI layer when they
  are reusable. Constants belong in the owning product's `constants/`; defaults
  and pure row mappers belong in its `data/`.
- Keep Data Entry row state, add/insert/remove/duplicate/move/paste/clear
  handlers, derived totals, and submit orchestration in feature hooks.
- Keep item, line, debit/credit, required-row, and balancing validation in
  `packages/books/src/validations/...`.
- Respect readonly modes in Data Entry tables and pass through validation errors
  to the shared component when rows are incomplete or out of balance.
- Use a custom simple table only when the rows are read-only or low-interaction.

# Form Fields

- Use a real `<label>` element for form fields whenever the field has visible
  label text.
- Mark required fields with `*` in the label.

# Validation

Validation belongs in the owning product, platform feature, or shared
`validations/` folder.

Validation files should contain:

- Zod schemas.
- Helper functions such as `validateFeatureForm(values)`.
- Cross-field checks, duplicate checks, conditional required fields, item table
  requirements, and debit/credit balance rules.
- Mapping from Zod errors to the feature's form error shape.

Hooks may call validation helpers, but hooks should not define validation rules.
Data files should not export validation helpers.

# Hook, Data, Type, Constant Separation

Hooks:

- Own client state, form state, derived state, table state, routing, and submit
  handlers.
- Call data mappers and validation helpers.
- Keep UI files mostly presentational.

Data:

- Mock/static records.
- Initial form values.
- Local storage helpers.
- Pure mappers such as `createFeatureFormValues`,
  `createFeatureRecord`, and `updateFeatureRecord`.

Types:

- Record types.
- Form value and form error types.
- Status/mode unions.

Constants:

- `FeatureHref`.
- Select options.
- Table columns.
- Pagination storage keys.
- Reusable copy/labels.

Services:

- API wrappers, server actions, TanStack Query key factories, and business
  operations that talk outside the UI layer.

Utils:

- Framework-independent, side-effect-free helpers shared by unrelated areas.
- Formatting and generic normalization, such as currency, date/time, file size,
  lowercase text, and whitespace normalization.
- Utilities should accept the values and options they need as parameters rather
  than reading feature state or environment state.
- Prefer focused files such as `currency.util.ts`, `date.util.ts`,
  `file.util.ts`, and `string.util.ts` over a generic `helpers.ts`.
- Import utilities through the `@/` alias, for example
  `@gr8books/shared/utils/date.util`.
- Keep validation in the owner's `validations/`; never create a
  `validation.util.ts` for application validation rules.

# Naming

- Use PascalCase for components, data files, constants, validations, and types.
- Use React hook naming for hooks, such as `usePurchaseRequestFormPage.ts`.
- Use lowercase concern-based names ending in `.util.ts` for shared utility
  files, such as `currency.util.ts`.
- Route-group folders stay lowercase where Next.js requires it.
- Prefer feature-specific names over vague names.

# Checks

Run checks once near the end of the work, not after every small edit.

```bash
pnpm lint
pnpm build
```

For route refactors, also search for old add routes:

```bash
rg '/add/new|add/\[recordId\]|add\\\[recordId\\\]' app/books packages -g '*.tsx' -g '*.ts'
```

# Styling

Use project Tailwind tokens from `app/globals.css`.

- `darknavy`
- `coralpink`
- `citron`
- `offwhite`
- `skyblue`

Prefer token classes such as `text-darknavy`, `bg-offwhite`,
`bg-coralpink`, `bg-citron`, and `bg-skyblue` over ad hoc hex values.
