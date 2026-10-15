# Gr8Books Neo Frontend Map

Last updated: 2026-10-14

Use this file as the first stop before changing the frontend. It is a compact graph of how the app is organized, where code belongs, and which files usually matter for common changes.

## Quick Facts

- Framework: Next.js App Router, React, TypeScript.
- Main app directory: `app/`.
- Source directory: `app/src/`, grouped by product, platform, shared code, and public site.
- Import alias: `@/*` maps to the repo root.
- Local dev server: `npm run dev`, served on `http://localhost:3001`.
- Backend API base URL: `NEXT_PUBLIC_API_BASE_URL`, usually `http://localhost:3000/api/v1`.
- Main frontend libraries: TanStack Query, Zustand, Axios, Zod, Tailwind CSS, lucide-react, Recharts, pdfmake.
- Route navigation cache: `next.config.ts` enables `experimental.staleTimes` with 30 seconds for dynamic segments and 5 minutes for static/prefetched segments.

## Runtime Graph

```mermaid
graph TD
  Browser[Browser] --> NextApp[Next App Router]
  NextApp --> RootLayout[app/layout.tsx]
  RootLayout --> AppProviders[AppProviders]
  RootLayout --> AppToaster[AppToaster]
  AppProviders --> QueryClient[QueryClientProvider]
  AppProviders --> AppStore[Zustand app store]
  AppProviders --> ThemeEffect[AppThemeEffect]
  QueryClient --> Pages[Route pages]
  AppStore --> AppShell[AppShell]
  Pages --> FeatureUi[product or platform UI]
  FeatureUi --> Hooks[owner hooks]
  FeatureUi --> Utils[shared utils]
  Hooks --> Services[owner services]
  Hooks --> Utils
  Services --> ApiClient[Axios ApiClient]
  ApiClient --> Backend[Nest backend API]
```

## Route Areas

```mermaid
graph TD
  App[app] --> Platform["(platform)"]
  Platform --> Auth["(auth)"]
  Platform --> AuthCallback["(auth-callback)"]
  App --> Accounting[accounting]
  App --> Crm[crm]
  App --> Payroll[payroll]
  App --> Public["(public)"]
  App --> ErrorPages[error and not-found]
  Accounting --> AppShellA[AppShell]
  Platform --> Workspace[workspace]
  Workspace --> AppShellB[AppShell]
  Auth --> AuthForms[auth UI]
```

- `app/accounting`: accounting routes under `/accounting`, including financial maintenance, inventory, sales, purchasing, and reports.
- `app/crm` and `app/payroll`: product entry routes, ready for their own features.
- `app/src/products/crm` and `app/src/products/payroll`: each has `ui`, `hooks`, `data`, `types`, `services`, `constants`, and `validations`. Empty layers are tracked placeholders until a feature needs them.
- `app/(platform)`: auth, workspace, master administration, account, billing, settings, and onboarding routes; route group does not appear in URLs.
- `app/(public)`: landing, pricing, and legal routes; route group does not appear in URLs.
- `app/(platform)/(auth)`: login, signup, password recovery, and verification routes.
- `app/(platform)/(auth-callback)`: OAuth callback routes.

Route files stay thin and render UI from their owner under `app/src/products`, `app/src/platform`, or `app/src/public-site`.

### Maintenance Domain Roots

Maintenance features are grouped by their business module instead of a generic `maintenance` source or route folder:

```txt
app/accounting/
  financial-maintenance/
  item-management/
  party-management/
  warehouse-management/
  delivery-vehicle-management/

app/src/products/accounting/{ui,hooks,services,data,types,constants,validations}/
  financial-maintenance/
  item-management/
  party-management/
  warehouse-management/
  delivery-vehicle-management/
```

Party Management, Warehouse Management, and Delivery Vehicle Management are independent module roots. Warehouse storage, inventory, and operation features live directly under `warehouse-management`; delivery vehicle operation features live directly under `delivery-vehicle-management`. New feature paths must use the same business-module root across routes and every source concern.

Financial Maintenance includes `services-maintenance` at `/accounting/financial-maintenance/services-maintenance`; it follows the drawer/list maintenance pattern and appears after Bank Masterfile in catalogs/navigation.

Legacy browser paths under `/maintenance/...` redirect temporarily to the corresponding business-module route. Backend API endpoints containing `/maintenance/` are unchanged.

## Source Directory Graph

```mermaid
graph TD
  Src["app/src"] --> Products[products]
  Src --> Platform[platform]
  Src --> Shared[shared]
  Src --> Public[public-site]
  Src --> Generated[generated]
  Products --> Accounting[accounting]
  Products --> Crm[crm]
  Products --> Payroll[payroll]
  Platform --> Auth[auth]
  Platform --> Workspace[workspace]
  Platform --> Shell[app-shell]
  Shared --> SharedUi[ui]
  Shared --> SharedUtils[utils]
```

### What Belongs Where

- `app/src/products/<product>/...`: product features, with `ui`, `hooks`, `services`, `data`, `types`, `constants`, and `validations` as needed.
- `app/src/platform/<feature>/...`: auth, workspace, billing, navigation, account, and app shell behavior shared by products.
- `app/src/shared/...`: cross-product UI, hooks, services, types, and pure helpers.
- `app/src/public-site/...`: marketing, pricing, and legal UI.
- `app/src/generated/...`: generated API clients.
- `app/src/shared/utils/...`: generic, pure formatting and normalization helpers shared
  across unrelated modules.
- Keep validation in the owning product or platform feature's `validations` folder.

### Shared Utilities

```txt
app/src/shared/utils/
  currency.util.ts  # formatCurrency(value, currencyCode = "PHP")
  date.util.ts      # formatDateTime(value, options)
  file.util.ts      # formatFileSize(bytes)
  status.util.ts # shared Active/Inactive switch options
  string.util.ts    # lowercase-text and whitespace normalization
```

Utilities are framework-independent and side-effect-free. They receive their
inputs through parameters and must not own React state, API access, browser
storage, feature business rules, or validation rules.

Use `app/src/shared/utils` when the same generic behavior is needed by unrelated
features. Keep feature-only helpers with the feature until they become genuinely
shared. Keep pure feature mappers in `data`, external operations in `services`,
stateful behavior in `hooks`, and Zod or application validation in
`validations`.

## Shared Runtime Files

- `app/layout.tsx`: root HTML/body, app metadata, providers, toaster.
- `app/src/platform/app-shell/ui/AppProviders.tsx`: mounts TanStack Query provider, loads session token into Zustand, applies theme.
- `app/src/shared/services/app/QueryClient.ts`: shared TanStack Query defaults.
- `app/src/shared/services/api/ApiClient.ts`: Axios client and error normalization.
- `app/src/shared/services/api/ApiUrl.ts`: reads and normalizes `NEXT_PUBLIC_API_BASE_URL`.
- `app/src/platform/app-shell/hooks/app/useAppStore.ts`: global Zustand state for access token, active company, auth readiness, sidebar open state.
- `proxy.ts`: guards `/onboarding/:path*` using the `gr8booksneo.accessToken` cookie.

## Main Shell

```mermaid
graph TD
  RouteLayout[workspace/master/accounting layout] --> AppShell
  AppShell --> UseMainLayout[useMainLayout]
  UseMainLayout --> TopbarData[profile/company/branch/navigation state]
  AppShell --> Topbar[AppTopbar]
  AppShell --> Sidebar[AppSidebar]
  AppShell --> Breadcrumbs[Breadcrumb header]
  AppShell --> Notifications[NotificationsPanel]
  AppShell --> Help[HelpDialog]
  AppShell --> Content[Route children]
```

Main shell entry points:

- `app/(platform)/workspace/layout.tsx`
- `app/(platform)/master/layout.tsx`
- `app/accounting/layout.tsx`
- `app/src/platform/app-shell/ui/AppShell.tsx`
- `app/src/platform/app-shell/hooks/useMainLayout.ts`
- `app/src/platform/app-shell/ui/topbar/*`
- `app/src/platform/app-shell/ui/sidebar/*`
- `app/src/platform/app-shell/ui/notifications/*`

Platform BIR Reports are available at `/master/bir-reports`. The route renders
`app/src/platform/master/ui/bir-reports/MasterBirReportsPage.tsx`; mock records and report
definitions live under `app/src/platform/master/data/bir-reports/` and
`app/src/platform/master/constants/bir-reports/`, with view state and browser exports in
`app/src/platform/master/hooks/bir-reports/`.

## Feature Module Pattern

Recommended module shape. Create only the route/source folders that the feature actually uses; do not keep empty folders just to match the pattern.

```txt
app/accounting/<domain>/<feature>/
  page.tsx
  add/page.tsx
  edit/[recordId]/page.tsx
  view/[recordId]/page.tsx

app/src/products/accounting/ui/<domain>/<feature>/
  FeatureListPage.tsx
  FeatureFormPage.tsx
  FeatureTable.tsx
  FeatureTableRow.tsx
  FeatureRecordActions.tsx
  FeatureDetailsPanel.tsx
  FeatureNotFound.tsx

app/src/products/accounting/hooks/<domain>/<feature>/
app/src/products/accounting/services/<domain>/<feature>/
app/src/products/accounting/data/<domain>/<feature>/
app/src/products/accounting/types/<domain>/<feature>/
app/src/products/accounting/constants/<domain>/<feature>/
app/src/products/accounting/validations/<domain>/<feature>/
```

For read-only or display-only modules, it is normal to omit unused `add`, `edit`, `view`, `services`, or `validations` folders. The folder structure should stay clean and reflect real files.

For new work, prefer specific names such as `PurchaseRequestListPage.tsx` and `PurchaseRequestFormPage.tsx`. Older modules may still use generic `Main.tsx`, `Action.tsx`, or `index.ts`; avoid extending that pattern for new modules.

## Data Flow For A Module Page

```mermaid
graph TD
  Page[route page.tsx] --> ListOrForm[Feature UI page]
  ListOrForm --> FeatureHook[Feature hook]
  FeatureHook --> Constants[constants]
  FeatureHook --> DataMappers[data mappers/defaults]
  FeatureHook --> Validation[Zod validation]
  FeatureHook --> Utils[shared pure utilities]
  FeatureHook --> QueryKeys[query keys]
  FeatureHook --> ApiService[API service]
  ApiService --> ApiClient[shared Axios client]
  ApiClient --> Backend[backend API]
  FeatureHook --> SharedTable[ModuleTable/TanStack table]
  ListOrForm --> SharedModuleUi[ModuleHeader/ModuleTable/etc]
  ListOrForm --> Utils
```

## Shared UI To Reuse

- Module list chrome: `app/src/shared/ui/modules/screen-elements/ModuleHeader.tsx`.
- Table shell: `app/src/shared/ui/modules/record-list-tables/ModuleTable.tsx`.
- Table pieces: `ModuleTableHeader.tsx`, `ModuleTableBody.tsx`, `ModuleTablePagination.tsx`, `utils.ts`.
- Module utilities: `ModuleTableToolbar.tsx`, `ModuleTableActions.tsx`, `ModuleStatisticCards.tsx`, `ModuleDrawer.tsx`, `ModuleNotFound.tsx`.
- App shell: `app/src/platform/app-shell/ui/*`.
- Dialogs and reusable inputs: `app/src/shared/ui/dialogs/*`, `form-controls/advanced-dropdown`, and `tour`.

## Common Change Paths

- Add a route: create a thin `page.tsx` under `app/...`, then put real UI in its product or platform folder.
- Add a CRUD module: create routes plus matching `ui`, `hooks`, `data`, `types`, `constants`, `validations`, and `services` folders as needed.
- Add API access: use `ApiClient` from `app/src/shared/services/api/ApiClient.ts`; keep query keys in a service file near the feature.
- Add form validation: put Zod schema and helpers in the owner's `validations/` folder.
- Add shared formatting or normalization: put a focused, pure helper under
  `app/src/shared/utils/*.util.ts`; do not create a catch-all `helpers.ts`.
- Add table behavior: build table state/columns in hooks/constants and render with shared `ModuleTable`.
- Change shell navigation: start with `useMainLayout.ts`, sidebar files, topbar files, and the accounting catalog at `app/src/products/accounting/data/navigation/ModuleCatalogData.ts`.
- Change auth/session behavior: check `app/src/platform/auth/services/*`, `app/src/platform/auth/data/*`, `AppProviders.tsx`, and `useAppStore.ts`.
- Change onboarding access: check `proxy.ts` and onboarding service/hook/UI files.

## Checks

Run near the end of frontend changes:

```bash
npm run lint
npm run build
```

For route refactors, also search for old route shapes:

```bash
rg '/add/new|add/\[recordId\]|add\\\[recordId\\\]' app/accounting app/src -g '*.tsx' -g '*.ts'
```

## Notes For Future Agents

- Read `AGENTS.md` before structural frontend changes; it is the source of detailed repo rules.
- Use Tailwind tokens from `app/globals.css`, especially `darknavy`, `coralpink`, `citron`, `offwhite`, and `skyblue`.
- Avoid putting hooks, constants, data, types, or validation in `ui/` folders.
- Prefer the existing modular monolith shape over introducing a new architecture.
