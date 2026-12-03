# Gr8Books Neo Frontend Map

Last reviewed: 2026-11-30

Use this file as the first stop before changing the frontend. It is a compact graph of how the app is organized, where code belongs, and which files usually matter for common changes.

## Quick Facts

- Framework: Next.js App Router, React, TypeScript.
- Main app directory: `app/`.
- Source package: `@gr8books/frontend` in `packages`, with source under `packages/src/{products,platform,shared,public-site}`. Products live under `products/{books,crm,payroll}`.
- Import aliases: `@/*` maps to the repo root; `@gr8books/frontend/*` maps to `packages/src/*`.
- Local dev server: `pnpm dev`, served on `http://localhost:3001`.
- Backend API base URL: `NEXT_PUBLIC_API_BASE_URL`, usually `http://localhost:3000/api/v1`.
- Main frontend libraries: TanStack Query, Zustand, Axios, Zod, Tailwind CSS, lucide-react, Recharts, pdfmake.
- Route navigation cache: `next.config.ts` enables `experimental.staleTimes` with 30 seconds for dynamic segments and 5 minutes for static/prefetched segments.

## Project Maintenance

- Frontend route: `/books/financial-maintenance/project-maintenance`. Feature files live under `products/books/<concern>/financial-maintenance/project-maintenance/`.
- Backend API: `/api/v1/maintenance/project-maintenance`; module code `PJM` and access key `maintenance.project` are unchanged.
- Previous `/books/project-maintenance` and `/project-maintenance` URLs temporarily redirect to the new route.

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
  App --> Books[books]
  App --> Crm[crm]
  App --> Payroll[payroll]
  App --> Public["(public)"]
  App --> ErrorPages[error and not-found]
  Books --> AppShellA[AppShell]
  Platform --> Workspace[workspace]
  Workspace --> AppShellB[AppShell]
  Auth --> AuthForms[auth UI]
```

- `app/books`: Books routes under `/books`, including financial maintenance, inventory, sales, purchasing, and reports.
- `app/crm` and `app/payroll`: product entry routes. `/payroll/dashboard` links to mock Company Information (`/payroll/company-information`) and Payroll Setup (`/payroll/payroll-setup`). Their UI, hooks, data, types, constants, and validation live under `packages/src/products/payroll/`; local drafts use browser storage. The Payroll sidebar uses the shared Accounting sidebar pattern: direct Dashboard, expandable Company Setup, Payroll Setup, and Timekeeping Setup sections. Its entries live in `packages/src/products/payroll/data/PayrollPreviewNavigationData.ts`; setup child links select tabs through the `tab` query parameter without adding separate route files.
- `packages/src/products/crm` and `packages/src/products/payroll`: each has `ui`, `hooks`, `data`, `types`, `services`, `constants`, and `validations`. Empty layers are tracked placeholders until a feature needs them.
- `app/(platform)`: auth, workspace, master administration, account, billing, settings, and onboarding routes; route group does not appear in URLs.
- `app/(public)`: landing, pricing, and legal routes; route group does not appear in URLs.
- `app/(platform)/(auth)`: login, signup, password recovery, and verification routes.
- `app/(platform)/(auth-callback)`: OAuth callback routes.

Route files stay thin and render UI from the owning workspace package.

### Maintenance Domain Roots

Maintenance features are grouped by their business module instead of a generic `maintenance` source or route folder:

```txt
app/books/
  financial-maintenance/
  item-management/
  party-management/
  warehouse-management/
  delivery-vehicle-management/

packages/src/products/books/{ui,hooks,services,data,types,constants,validations}/
  financial-maintenance/
  item-management/
  party-management/
  warehouse-management/
  delivery-vehicle-management/
```

Party Management, Warehouse Management, and Delivery Vehicle Management are independent module roots. Warehouse storage, inventory, and operation features live directly under `warehouse-management`; delivery vehicle operation features live directly under `delivery-vehicle-management`. New feature paths must use the same business-module root across routes and every source concern.

Financial Maintenance includes `services-maintenance` at `/books/financial-maintenance/services-maintenance`; it follows the drawer/list maintenance pattern and appears after Bank Masterfile in catalogs/navigation.

Legacy browser paths under `/maintenance/...` redirect temporarily to the corresponding business-module route. Backend API endpoints containing `/maintenance/` are unchanged.

## Source Directory Graph

```mermaid
graph TD
  Src["packages"] --> Products[products]
  Products --> Books[books]
  Products --> Crm[crm]
  Products --> Payroll[payroll]
  Src --> Platform[platform]
  Src --> Shared[shared]
  Src --> Public[public-site]
  Shared --> Generated[generated]
  Platform --> PlatformUi[ui]
  Platform --> PlatformHooks[hooks]
  Platform --> PlatformData[data]
  PlatformUi --> Auth[auth]
  PlatformUi --> Workspace[workspace]
  PlatformUi --> Shell[app-shell]
  Shared --> SharedUi[ui]
  Shared --> SharedUtils[utils]
```

### What Belongs Where

- `packages/src/products/<product>/...`: Books, CRM, and Payroll features share one workspace package. Each product keeps `ui`, `hooks`, `services`, `data`, `types`, `constants`, and `validations` as needed.
- `packages/src/platform/<concern>/<feature>/...`: auth, workspace, billing, navigation, account, and app shell behavior shared by products. Concerns include `ui`, `hooks`, `data`, `services`, `types`, `constants`, and `validations`.
- `packages/src/shared/...`: cross-product UI, hooks, services, types, and pure helpers.
- `packages/src/public-site/...`: marketing, pricing, and legal UI.
- `packages/src/shared/generated/...`: generated API clients.
- `packages/src/shared/utils/...`: generic, pure formatting and normalization helpers shared
  across unrelated modules.
- Keep validation in the owning product or platform feature's `validations` folder.

### Shared Utilities

```txt
packages/src/shared/utils/
  currency.util.ts  # formatCurrency(value, currencyCode = "PHP")
  date.util.ts      # formatDateTime(value, options)
  file.util.ts      # formatFileSize(bytes)
  status.util.ts # shared Active/Inactive switch options
  string.util.ts    # lowercase-text and whitespace normalization
```

Utilities are framework-independent and side-effect-free. They receive their
inputs through parameters and must not own React state, API access, browser
storage, feature business rules, or validation rules.

Use `packages/src/shared/utils` when the same generic behavior is needed by unrelated
features. Keep feature-only helpers with the feature until they become genuinely
shared. Keep pure feature mappers in `data`, external operations in `services`,
stateful behavior in `hooks`, and Zod or application validation in
`validations`.

## Shared Runtime Files

- `app/layout.tsx`: root HTML/body, app metadata, providers, toaster.
- `packages/src/platform/ui/app-shell/AppProviders.tsx`: mounts TanStack Query provider, loads session token into Zustand, applies theme.
- `packages/src/shared/services/app/QueryClient.ts`: shared TanStack Query defaults.
- `packages/src/shared/services/api/ApiClient.ts`: Axios client and error normalization.
- `packages/src/shared/services/api/ApiUrl.ts`: reads and normalizes `NEXT_PUBLIC_API_BASE_URL`.
- `packages/src/platform/hooks/app-shell/app/useAppStore.ts`: global Zustand state for access token, active company, auth readiness, sidebar open state.
- `proxy.ts`: guards `/onboarding/:path*` using the `gr8booksneo.accessToken` cookie.

## Main Shell

```mermaid
graph TD
  RouteLayout[workspace/master/books layout] --> AppShell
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
- `app/books/layout.tsx`
- `packages/src/platform/ui/app-shell/AppShell.tsx`
- `packages/src/platform/hooks/app-shell/useMainLayout.ts`
- `packages/src/platform/ui/app-shell/topbar/*`
- `packages/src/platform/ui/app-shell/sidebar/*`
- `packages/src/platform/ui/app-shell/notifications/*`

Platform Add-Ons are available at `/master/add-ons` (list, add, edit, view). They are API-backed through
`GET|POST|PATCH /master/add-ons` (`packages/src/platform/services/master/add-ons/`), with Zod validation in
`validations/master/add-ons/`. The form lists real modules from `/master/module-systems/modules` grouped by
system. The list's "Branch, Satellite & User Add-Ons" cards edit the per-unit monthly/yearly price
(`usageMetric` records); when active, that price drives the prorated add-branch/satellite/user charge and
the renewal extras, otherwise the plan's unit price applies. Granted module add-ons and extra units appear as
lines in the company Billing page total.

Workspace Return & Refund is available at `/workspace/return-and-refund` (company admins only). It is API-backed through
`GET|POST /workspace/return-and-refund` and `POST /workspace/return-and-refund/:requestId/cancel`
(`packages/src/platform/services/workspace/return-and-refund/`), with Zod validation in
`validations/workspace/return-and-refund/`. Amounts arrive in centavos and are mapped to pesos in the module's `data/`.

Master Refund Requests are available at `/master/refund-requests` (INTEGR8 super admins; sidebar entry after Revenue & Transactions). They are API-backed through
`GET /master/refund-requests` and `POST /master/refund-requests/:requestId/approve|reject`
(`packages/src/platform/services/master/refund-requests/`), with Zod validation in
`validations/master/refund-requests/`. Approving sends the refund through PayMongo and removes the returned item; refunds and add-on cancellation
are no longer available from Workspace Billing & Subscription.

Platform BIR Reports are available at `/master/bir-reports`. The route renders
`packages/src/platform/ui/master/bir-reports/MasterBirReportsPage.tsx`; mock records and report
definitions live under `packages/src/platform/data/master/bir-reports/` and
`packages/src/platform/constants/master/bir-reports/`, with view state and browser exports in
`packages/src/platform/hooks/master/bir-reports/`.

Master Announcements are available at `/master/announcements` (list, add, edit, view). They are API-backed through
the generated `master-announcements` Orval client (`GET|POST|PATCH /master/announcements`, plus `/:id/publish`,
`/:id/unpublish`, `/:id/archive`), wrapped in `packages/src/platform/services/master/announcements/`. Source lives in
`packages/src/platform/{types,constants,data,services,hooks,validations,ui}/master/announcements/`; the form reuses
`MasterDefaultRoleCompanySelector` with real companies from `fetchMasterDefaultRoleContext()`. Date inputs are
Asia/Manila wall time and are converted to ISO UTC by `packages/src/shared/utils/manila-datetime.util.ts`.

## Feature Module Pattern

Recommended module shape. Create only the route/source folders that the feature actually uses; do not keep empty folders just to match the pattern.

```txt
app/books/<domain>/<feature>/
  page.tsx
  add/page.tsx
  edit/[recordId]/page.tsx
  view/[recordId]/page.tsx

packages/src/products/books/ui/<domain>/<feature>/
  FeatureListPage.tsx
  FeatureFormPage.tsx
  FeatureTable.tsx
  FeatureTableRow.tsx
  FeatureRecordActions.tsx
  FeatureDetailsPanel.tsx
  FeatureNotFound.tsx

packages/src/products/books/hooks/<domain>/<feature>/
packages/src/products/books/services/<domain>/<feature>/
packages/src/products/books/data/<domain>/<feature>/
packages/src/products/books/types/<domain>/<feature>/
packages/src/products/books/constants/<domain>/<feature>/
packages/src/products/books/validations/<domain>/<feature>/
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

- Module list chrome: `packages/src/shared/ui/modules/screen-elements/ModuleHeader.tsx`.
- Table shell: `packages/src/shared/ui/modules/record-list-tables/ModuleTable.tsx`.
- Table pieces: `ModuleTableHeader.tsx`, `ModuleTableBody.tsx`, `ModuleTablePagination.tsx`, `utils.ts`.
- Module utilities: `ModuleTableToolbar.tsx`, `ModuleTableActions.tsx`, `ModuleStatisticCards.tsx`, `ModuleDrawer.tsx`, `ModuleNotFound.tsx`.
- App shell: `packages/src/platform/ui/app-shell/*`.
- Dialogs and reusable inputs: `packages/src/shared/ui/dialogs/*`, `form-controls/advanced-dropdown`, and `tour`.

## Common Change Paths

- Add a route: create a thin `page.tsx` under `app/...`, then put real UI in its product or platform folder.
- Add a CRUD module: create routes plus matching `ui`, `hooks`, `data`, `types`, `constants`, `validations`, and `services` folders as needed.
- Add API access: use `ApiClient` from `packages/src/shared/services/api/ApiClient.ts`; keep query keys in a service file near the feature.
- Add form validation: put Zod schema and helpers in the owner's `validations/` folder.
- Add shared formatting or normalization: put a focused, pure helper under
  `packages/src/shared/utils/*.util.ts`; do not create a catch-all `helpers.ts`.
- Add table behavior: build table state/columns in hooks/constants and render with shared `ModuleTable`.
- Change shell navigation: start with `useMainLayout.ts`, sidebar files, topbar files, and the accounting catalog at `packages/src/products/books/data/navigation/ModuleCatalogData.ts`.
- Change auth/session behavior: check `packages/src/platform/services/auth/*`, `packages/src/platform/data/auth/*`, `AppProviders.tsx`, and `useAppStore.ts`.
- Change onboarding access: check `proxy.ts` and onboarding service/hook/UI files.

## Checks

Run near the end of frontend changes:

```bash
npm run lint
npm run build
```

For route refactors, also search for old route shapes:

```bash
rg '/add/new|add/\[recordId\]|add\\\[recordId\\\]' app/books packages -g '*.tsx' -g '*.ts'
```

## Notes For Future Agents

- Read `AGENTS.md` before structural frontend changes; it is the source of detailed repo rules.
- Use Tailwind tokens from `app/globals.css`, especially `darknavy`, `coralpink`, `citron`, `offwhite`, and `skyblue`.
- Avoid putting hooks, constants, data, types, or validation in `ui/` folders.
- Prefer the existing modular monolith shape over introducing a new architecture.
