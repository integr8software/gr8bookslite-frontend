# Gr8 Neo Frontend Architecture Discovery

> Historical implementation/discovery report. Paths, migration status, and test results below describe that review, not the current checkout. Consult `AGENTS.md`, the repository README, and current source before using these instructions.

**Repository inspected:** `gr8bookslite-frontend`  
**Purpose:** Record the frontend architecture and integration boundaries present in this repository as inspected. This is a discovery document; it does not prescribe or implement a future Gr8 Neo architecture.

## 1. Executive Summary

The frontend is a standalone Next.js App Router application, built with React and TypeScript. It is organized as a modular monolith: Next route files are generally thin entry points and domain/feature components, hooks, data, validation, types, and API services live under `app/src`. The largest route family is `(modules)`, whose current product surface is strongly oriented toward Accounting & Inventory, alongside platform surfaces for authentication, workspace/company, onboarding, billing, account/profile, and administration.

The frontend has no database schema of its own. Most server data is intended to come from the separate backend REST API. Browser requests use a same-origin Next.js backend-for-frontend (BFF) proxy, which reads an HttpOnly access-token cookie and forwards a Bearer token to the backend. OpenAPI-generated TypeScript clients and React Query hooks are checked into the frontend, with Orval configured to read `../gr8bookslite-backend/openapi.json`; this is a direct repository-to-repository build-time dependency.

The visible application surface is not uniformly backed by persisted backend APIs. Some feature services wrap generated backend endpoints, while representative bank-reconciliation and inventory flows use in-memory sample records, local storage, or simulated behavior. Thus route/module presence alone does not establish a persisted backend capability.

Authentication and the application shell are shared across the frontend: login and Google OAuth flows, session cookie handling, company context switching, navigation derived from backend profile/module data, and user-facing route checks sit alongside accounting screens. The frontend has no Payroll or CRM product routes or feature directories found by the inspected searches.

Deployment evidence and staging automation: The repository contains an IIS reverse-proxy configuration (`web.config`), PM2 staging process definition (`ecosystem.config.cjs`), and an automated GitHub Actions deployment workflow (`.github/workflows/deploy-staging.yml`) targeting a self-hosted Windows runner on the staging host (`I:\Gr8BooksNeo\apps\frontend`). Earlier README notes also reference Vercel preview environments, but the active staging host topology uses PM2 and IIS.

## 2. Current Repository Structure

Important root-level areas:

- `app/` — Next.js App Router routes, layouts, route handlers, global styles, and the frontend's `app/src` feature architecture.
- `app/src/` — domain and shared application code: UI, hooks, services, data, types, validation, utilities, constants, agents, and generated API clients.
- `public/` — static assets served by Next.js.
- `docs/` — feature/integration notes, reviews, and implementation/planning documents. These are useful context but may describe an intended or historical state; code was used to establish current behavior.
- `.github/workflows/` — quality/security/architecture automation, plus `.github/workflows/deploy-staging.yml` for self-hosted Windows staging auto-deployment.
- `orval.config.ts` — OpenAPI client generation configuration.
- `next.config.ts`, `proxy.ts`, `tsconfig.json`, `tsconfig.build.json` — framework, request interception, and compiler configuration.
- `ecosystem.config.cjs`, `web.config` — PM2 process and IIS reverse-proxy configuration.
- `.env.example`, `env.staging.example` — example runtime variables; actual local secret-bearing environment files were not inspected.

The route tree uses route groups, which organize layouts without adding their names to URLs:

- `(auth)` — sign-in and account access flows.
- `(auth-callback)` — OAuth callback/exchange flows.
- `(landing-page)` — public landing and marketing pages.
- `(modules)` — the main authenticated accounting/business application surface.
- Other top-level route families include workspace, master administration, account/profile, onboarding, billing/payment, and error routes.
- `app/api/` — Next.js route handlers for auth/session BFF endpoints, the generic backend proxy, report PDF rendering, and exchange-rate lookup.

The inspected repository has roughly 350 `page.tsx` files, with roughly 260 under `(modules)`. These counts describe route-file scale, not the number of backend capabilities.

## 3. Current Next.js Architecture

- The Next application is rooted at `app/`; `app/layout.tsx` is the root layout. It reads the theme cookie on the server and wraps the tree in `AppProviders`, toaster UI, and initial theme setup.
- `proxy.ts` exports the Next request proxy and delegates to `ResolveAuthProxyResponse`. Its matcher excludes API routes, Next assets, favicon/manifest, and paths that look like files.
- `next.config.ts` disables the powered-by header, configures a development origin, externalizes jsreport/Puppeteer packages, sets Turbopack root and stale-time settings, allows a staging origin for Server Actions, and adds security headers. Production type checking points at `tsconfig.build.json`; development uses `tsconfig.json`.
- TypeScript strict mode is enabled, with `@/*` resolving from the repository root.
- The `package.json` uses Next 16, React 19, TypeScript 5, Tailwind CSS 4, Axios, TanStack Query/Table, Zustand, Zod, Orval, and feature-specific libraries described below. The `dev` and `start` scripts use port 3001. Scripts include build, lint, formatting, and `api:generate`; no test script was found.
- Root providers configure TanStack Query and shared app state. TanStack Query is used for server state; Zustand holds a limited amount of client shell/session/context state. There is no evidence of a frontend-owned persistence/database layer.

### Route and module registration

Route availability is mostly expressed by filesystem routes, while in-app module navigation is mapped from backend profile/module data through `UserModuleNavigationAdapter` and `MODULE_ROUTE_MAP`. Route pages commonly import a feature UI component from `app/src/ui` and provide page metadata/layout composition. The main shell composes top bar, sidebar, breadcrumb, notification/help/search controls, company/branch controls, approval indicators, and assistant surfaces.

## 4. Module Inventory

The primary `(modules)` route families found are:

- `accounts-payable`
- `cash-disbursement`
- `cash-receipt`
- `dashboard`
- `delivery-vehicle-management`
- `financial-maintenance`
- `general-journal`
- `inventory`
- `item-management`
- `others`
- `party-management`
- `financial-maintenance/project-maintenance` (nested under Financial Maintenance)
- `purchasing`
- `sales`
- `system-administration`
- `warehouse-management`

These are frontend route and UI domains. Their integration maturity differs: some services call generated backend endpoints; some have only query-key scaffolding, mock data, browser storage, or simulated actions. The observed route taxonomy is therefore not a definitive statement about backend ownership or persistence.

Platform-facing frontend areas include auth and account recovery, workspace/company context, master/system administration, onboarding, plan selection, subscription/billing screens, user/profile settings, and shared navigation. The frontend does not include a single centralized feature-module registry for all route files; navigation is adapted from backend-provided module metadata and local route mappings.

No Payroll or CRM route families or corresponding feature paths were found in the inspected route/source searches.

## 5. Frontend Data and API Architecture

The frontend has no Prisma schema or direct database connection. It consumes the backend REST API and also contains local/mock feature data in some screens.

### Backend request path

1. Browser-facing services use `ApiUrl` to target same-origin `/api/backend`.
2. `app/api/backend/[...path]/route.ts` handles common HTTP verbs, reads the access token from the server cookie helper, adds `Authorization: Bearer …`, forwards to `NEXT_PUBLIC_API_BASE_URL`, strips hop-by-hop/cookie headers, and disables caching.
3. Backend responses return through the Next route handler to browser callers.
4. Shared Axios `ApiClient` applies a 15-second timeout, common error shaping, tracing/deduplication behavior, and auth-expired event handling. Orval's mutator delegates generated calls through the shared client.
5. Server-side service calls use the backend base URL directly and attach the token through the server auth helper.

The BFF centralizes token forwarding and avoids exposing the backend access token to browser JavaScript. The backend remains the authority for persisted data and authorization decisions.

### Generated and handwritten services

`orval.config.ts` consumes `../gr8bookslite-backend/openapi.json` and writes generated endpoint functions, schemas, and React Query hooks under `app/src/generated/api` with tag-based splitting and an Axios mutator. Generated output is checked into this frontend repository. Feature services commonly wrap generated calls with query keys, input/output mapping, or domain-specific behavior. This means the frontend's generated contract is coupled to a sibling backend checkout and can diverge if the specification and checked-in generated files are not refreshed together.

### Mixed persistence/integration state

Representative backend-connected areas include purchasing requests/orders, billing, party management, and other services importing generated clients. Representative local/simulated areas include bank reconciliation (in-memory sample records and simulated matching/actions), post-dated checks (local storage), and several inventory workflows with browser/local mock data. Some feature folders contain only query-key files or data definitions. Assess each feature service/data adapter before treating it as a live backend integration.

## 6. Frontend Domain Classification

This is a classification of UI ownership based on route/source organization, not a proposal to change ownership.

| Frontend area                   | Current location                                                             | Observed role                | Notes                                                                             |
| ------------------------------- | ---------------------------------------------------------------------------- | ---------------------------- | --------------------------------------------------------------------------------- |
| Authentication/account access   | `app/(auth)`, `app/(auth-callback)`, `app/api/auth`, `app/src/services/auth` | Platform-facing              | Login, registration, OAuth, recovery, cookie/session BFF.                         |
| Workspace/company context       | workspace routes, `app/src/shared/ui/main-layout`, auth context routes       | Platform-facing              | Company/branch selection and context switching affect shared shell state.         |
| Master administration           | master routes and system-administration module UI                            | Platform/admin               | Frontend surfaces include module, role, user, and package-related administration. |
| Subscription/onboarding/billing | onboarding, billing/payment routes, `app/src/services/billing`               | Platform-facing              | Includes plan/checkout/payment UX; the backend is the persisted authority.        |
| Accounting & Inventory          | `(modules)` and `app/src/ui                                                  | hooks                        | services                                                                          | data/modules` | Accounting-oriented | Largest product surface; backend coverage varies by feature. |
| Shared shell and controls       | `app/src/ui/shared`, shared hooks/services                                   | Cross-cutting                | Layout, app providers, common tables/forms, auth-aware navigation.                |
| Payroll                         | Not found                                                                    | Absent in inspected frontend | No current module to classify.                                                    |
| CRM                             | Not found                                                                    | Absent in inspected frontend | No current module to classify.                                                    |

## 7. Tenant, Company, and Branch Context in the Frontend

The frontend does not define tenant data models. It consumes the active company and branch context exposed by backend authentication/profile APIs and company-switch responses.

- Auth profile data is used by the shell and navigation adapter to obtain user identity, active company/access, user modules, and permissions.
- Company switching is routed through `app/api/auth/context/company`, which calls the backend and updates the HttpOnly access-token cookie with the returned context-bearing token/session response.
- The main layout's branch selection state is persisted in local storage under `gr8booksneo:main-layout:active-branch`; company/branch context changes reset relevant app state/query cache in context flows.
- The Zustand app store holds active company/branch identifiers and display names, session-ready state, shell-switch state, and sidebar state. It does not use Zustand's persist middleware.
- API services may include company/branch identifiers in requests as defined by their endpoint contracts. Tenant enforcement is not implemented by the frontend; backend authorization and tenant-scoped queries must enforce it.

The frontend interaction is approximately:

`User signs in → backend profile/session identifies active company/access → shell derives permitted navigation → user selects/switches company or branch → backend context endpoint returns updated session context → frontend updates cookie/state and requests data through BFF.`

The exact authoritative resolution and validation of company/branch context resides in the backend, not this repository.

## 8. Authentication Architecture

- `AuthCookieServer.ts` is a server-only cookie helper using Next's `cookies()`. The access-token cookie is HttpOnly, path `/`, SameSite Lax, secure according to environment/configuration, and may use a configured domain. Remember-me controls a longer (30-day) max age.
- `app/api/auth/login` posts credentials to the backend and stores the returned access token in the cookie. Logout clears it. `/api/auth/me` forwards the token to backend `/auth/me`.
- `/api/auth/session` exposes session presence/hydration behavior and has a POST path that accepts an access token and sets the cookie. It does not itself validate the token with the backend.
- Google OAuth routes redirect through backend OAuth and exchange/complete the callback through frontend route handlers.
- Registration/email OTP and password reset/invitation flows use backend endpoints through server actions/services. The inspected source contains only a small number of Server Action modules, mainly auth registration/password/cookie operations.
- `AuthBackendServer.ts` attaches a Bearer token read from the cookie for backend fetches; it does not forward the browser cookie to the backend.
- The root `proxy.ts` guard checks whether the access-token cookie exists and applies route redirects. It does not cryptographically verify the token. JWT payload decoding is used to choose fallback routing, not to establish backend authorization.
- Client session hydration calls the session endpoint and stores an `AuthenticatedSessionMarker` in Zustand rather than exposing/storing the JWT in the app store. A 401 dispatches an auth-expired event and shared handlers clear cache/redirect.

## 9. Authorization and Navigation

The frontend receives role/module/permission information from backend profile/auth responses. `AuthRouteAccess` and `useMainLayout` apply user-facing access and navigation behavior for master, workspace, and dashboard contexts. `UserModuleNavigationAdapter` turns backend module records into navigation entries using the local `MODULE_ROUTE_MAP`; it also contains compatibility handling for special approval-management and OCR routes.

These checks control presentation and navigation. API access must still be enforced by backend guards and policies. A cookie-presence check or hidden menu is not an authorization boundary. Frontend administration screens exist for some users/roles/permissions, but actual role and permission persistence is performed by the backend.

## 10. Product, System, and Module Representation

The backend auth/profile contract supplies module/navigation records; the frontend maps backend module codes to route slugs in `app/src/shared/data/modules/ModuleCatalogData.ts`. The adapter translates permissions/action requirements to navigation visibility and includes special handling for legacy keys and selected routes.

Master/admin route surfaces include system/module/navigation and package/plan management experiences. Frontend files indicate those metadata are managed through backend endpoints, but the frontend does not own the definitive product/module catalog. The route map is a local compatibility/catalog layer and therefore a coupling point when backend module codes or product ownership change.

No Payroll or CRM module mapping was found. Existing route/module metadata is centered on the current accounting/business product and platform administration.

## 11. Subscription Architecture

Subscription and plan selection are represented in onboarding, pricing, master administration, and workspace billing frontend screens. Services under `app/src/services/onboarding` and billing call backend endpoints (some generated and some handwritten) and map plan/subscription responses for presentation. Frontend navigation/feature access is also influenced by backend `userModules` and permissions.

The frontend does not compute authoritative subscription entitlement from a local database. Any plan/module entitlement decision is backend-owned; UI checks and route visibility are presentation behavior. Docs mention a mock workspace-billing transaction surface, so individual billing screens should be checked for backend persistence before treating them as fully live.

The observed frontend flow is: user/company sees plan/onboarding or billing UI → frontend submits plan or payment-related action to backend or provider integration → backend returns subscription/profile/module state → shell renders the resulting permitted navigation. The repository alone does not prove the complete lifecycle or all entitlement rules.

## 12. Billing and Payment Architecture

`app/src/services/billing` contains billing API/query-key and manual billing services plus `PaymongoClient.ts`. PayMongo is used in the browser for card tokenization/payment-source interaction with a configured public key and public API base; secret-key payment processing and subscription truth remain backend responsibilities per the frontend integration boundary. Billing pages also cover invoices/payment attempts or account billing as exposed by backend contracts.

The client configuration uses `NEXT_PUBLIC_PAYMONGO_PUBLIC_KEY` and `NEXT_PUBLIC_PAYMONGO_API_BASE_URL`; these are public browser configuration values, not secret credentials. Backend billing endpoints are accessed through the BFF/client service path. The checked-in frontend code does not establish how webhook verification or final payment settlement is implemented; those are backend concerns.

## 13. Frontend API Contract and Build-Time Dependency

- OpenAPI source configured at `../gr8bookslite-backend/openapi.json`.
- Generated clients, schemas, and React Query hooks under `app/src/generated/api`.
- Orval uses tag splitting, React Query generation, and `OrvalApiClient` as its mutator; generation cleans the configured output directory.
- Handwritten feature services provide query keys and mapping/wrapper logic, with some features bypassing generated APIs for mock/local behavior.
- The sibling-repository relative path means generation assumes a particular checkout layout. The repository does not contain its own authoritative backend OpenAPI source.

## 14. Testing and Quality Automation

`package.json` contains lint, formatting, build, and API generation scripts, but no `test` script was found. A small number of `*.test.*` source files exist, including accounting-entry behavior and OCR mapper tests. No Jest, Vitest, Playwright, or Cypress configuration was found in the inspected root. CI workflows run repository quality/security/architecture automation; this report did not run tests or builds.

## 15. External Integrations

| Integration                                    | Frontend use/owner          | Observed boundary                                                                                                |
| ---------------------------------------------- | --------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Backend REST API                               | Shared application services | Most persisted domain data flows through the Next BFF and backend.                                               |
| OpenAPI / Orval                                | Build-time API contract     | Reads sibling backend `openapi.json`; generated clients are checked in.                                          |
| Google OAuth                                   | Auth                        | Redirect/callback is coordinated with backend and frontend route handlers.                                       |
| PayMongo                                       | Billing UI                  | Browser public-key card/tokenization integration; backend owns secret processing/settlement.                     |
| jsreport, Handlebars, Chrome/Puppeteer         | Customized report rendering | Node route handler renders PDF; deployment must support the externalized packages/runtime.                       |
| BSP RERB Excel, Frankfurter, open.er-api       | Exchange rates              | Next route tries BSP RERB Excel first, then fallback rate providers; response is cached/revalidated for an hour. |
| Nominatim, Photon                              | Address/geocoding UI        | Direct geocoding lookups from frontend utility/service areas.                                                    |
| ExcelJS, pdfmake, bwip-js                      | Export/report/barcode UI    | Client-side document/export utilities.                                                                           |
| Leaflet, Recharts, Lottie, dnd-kit, image crop | UI features                 | Visualization, maps, animation, interactions, image manipulation.                                                |
| Redis, queues, AWS/S3/Textract                 | Not established in frontend | These are not frontend-owned integrations in the inspected source; backend may own them.                         |

## 16. Shared/Common Frontend Architecture

`app/src/ui/shared` contains application-wide presentation pieces: app providers, main layout, common table/form patterns, accounting-entry/data-entry components, notifications, and shared controls. Shared hooks include app/session/layout/context behavior; shared services include API client/runtime URL and auth helpers; common types/constants/data include module navigation, route mappings, and cross-feature contracts.

Some code under shared is genuinely cross-cutting (API transport, shell, theme, generic form/table primitives). Other shared code is accounting-oriented, especially accounting-entry and transaction-data-entry components. Their location means product separation would need ownership analysis; the folder name alone does not make them product-neutral.

`app/src/agents` contains assistant-related prompt/configuration or helper areas for AI assistant/chatbot, auth, modules, and onboarding. Assistant surfaces are shared shell features, while module-specific behavior may have accounting dependencies.

## 17. Cross-Domain Dependency Map

Observed frontend dependency directions:

```text
Next App Router routes
 ├── Authentication routes → auth services/server actions → auth BFF routes → backend auth endpoints
 ├── Platform routes (workspace/master/onboarding/billing)
 │    ├── shared shell/providers/auth profile
 │    ├── backend API services through ApiClient/BFF
 │    └── PayMongo browser integration (billing UI)
 └── Accounting/business routes
      ├── shared shell, company/branch context, navigation and permissions
      ├── feature hooks → feature services/query keys
      │    ├── generated Orval clients → shared Axios mutator → /api/backend BFF → backend
      │    └── local/mock data adapters for selected flows
      ├── shared accounting-entry and data-entry UI
      └── OCR/AI and report/export utilities where used

Shared API/auth transport
 ├── all persisted feature calls → backend REST API
 └── backend API contract generation → sibling backend openapi.json

Company and branch context
 ├── auth/profile and context-switch endpoints
 ├── shared shell and navigation
 └── feature requests/query caches and branch selection
```

Specific frontend cross-domain couplings include:

- All authenticated product routes depend on shared auth/session and shell behavior.
- Feature navigation depends on backend module/permission data plus local route-code mappings.
- Feature data and query cache behavior depends on company/branch context changes.
- Accounting entry forms and posting-oriented components are shared across multiple accounting flows.
- Billing UI uses platform auth/company context and a separate PayMongo browser SDK path.
- OCR/assistant UI is shared or embedded into business flows but API persistence/processing is backend-owned.
- Report rendering is implemented as a Next API route and serves system-administration reporting features.

## 18. Deployment and Environment Architecture

Active staging setup and repository evidence:

- `.env.example` and `env.staging.example` document `NEXT_APP_URL`, `NEXT_PUBLIC_API_BASE_URL`, PayMongo public configuration, and auth cookie secure/domain options.
- `ecosystem.config.cjs` defines the PM2 process `gr8booksneo-frontend-staging`, runs `node_modules\next\dist\bin\next start -p 3001` with Node, autorestarts on failure, and executes within `I:\Gr8BooksNeo\apps\frontend`.
- `web.config` forwards IIS inbound requests on the Windows host to `http://localhost:3001` and forwards host/protocol headers.
- `.github/workflows/deploy-staging.yml` automates deployment upon pushes to `staging` using a self-hosted Windows X64 runner:
  - Fetches and verifies exact staging commit `$env:GITHUB_SHA`.
  - Stops `gr8booksneo-frontend-staging` via PM2.
  - Installs dependencies using `corepack pnpm install --frozen-lockfile --prod=false` (ensuring build-time devDependencies are available even under production environments).
  - Builds Next.js using `corepack pnpm run build` (`next build --turbopack`).
  - Restarts and saves PM2 via `pm2 startOrRestart ecosystem.config.cjs --update-env` and `pm2 save`.
  - Uses explicit PowerShell `$LASTEXITCODE` assertions (`Assert-Success`) after each step.
- GitHub Actions workflows also cover PR quality analysis, scheduled dependency security scans, and weekly architecture review.
- Historical README references mention Vercel Preview options, but the dedicated staging server runs PM2 and IIS on Windows.

## 19. Domain Ownership Matrix

| Existing area                | Current location                                        | Likely domain           | Dependencies                                                          | Separation difficulty                                                 |
| ---------------------------- | ------------------------------------------------------- | ----------------------- | --------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Auth/session                 | `app/(auth*)`, `app/api/auth`, `app/src/services/auth`  | Platform                | Backend auth contract, cookie/BFF, profile, company context           | HIGH — shared by every product and coupled to token/session behavior. |
| Shared app shell             | `app/src/ui/shared`, shared hooks                       | Platform                | Auth profile, module catalog, company/branch context, app state       | HIGH — central navigation and context UX across products.             |
| Workspace/company UI         | workspace routes, shared shell/context                  | Platform                | Backend company/session APIs; local branch selection state            | HIGH — context is threaded through authenticated features.            |
| Master/system administration | master routes, system-administration UI                 | Platform/admin          | Backend roles, modules, permissions, plans and users                  | MEDIUM-HIGH — cross-cutting metadata and auth assumptions.            |
| Onboarding/plans             | onboarding routes/services                              | Platform                | Company, subscription/plan APIs, auth                                 | MEDIUM-HIGH — depends on platform subscription lifecycle.             |
| Billing/payment UI           | billing routes, `app/src/services/billing`              | Platform                | Company/session, billing API, PayMongo public SDK                     | HIGH — external provider flow plus backend settlement contract.       |
| Accounting & Inventory UI    | `(modules)`, `app/src/{ui,hooks,services,data}/modules` | Accounting              | Shared auth/company/branch, generated API, shared accounting-entry UI | HIGH — broad feature surface and uneven backend/local persistence.    |
| API client/BFF               | `app/api/backend`, shared API services                  | Platform                | Cookie auth, backend URL, generated contract                          | HIGH — all persisted feature domains depend on this transport.        |
| Generated API types/hooks    | `app/src/generated/api`, `orval.config.ts`              | Shared contract         | Sibling backend OpenAPI file, mutator                                 | HIGH — build-time coupling and shared type surface.                   |
| PDF/report rendering         | `app/api/customize-report`, report services             | Accounting/admin shared | Node runtime, jsreport/Chrome/Puppeteer, backend report inputs        | MEDIUM — runtime/package constraints and consumers need mapping.      |
| Payroll                      | Not found                                               | Absent                  | —                                                                     | Not applicable to current frontend.                                   |
| CRM                          | Not found                                               | Absent                  | —                                                                     | Not applicable to current frontend.                                   |

## 20. Refactoring Risks

| Risk                                             | Rating      | Evidence and reason                                                                                                                                                            |
| ------------------------------------------------ | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Shared auth/BFF/session behavior                 | CRITICAL    | One cookie/session path, auth profile, and generic BFF serve all protected areas; product separation cannot treat auth as feature-local.                                       |
| Context propagation and cache invalidation       | HIGH        | Company/branch context lives in shell/store/local storage and affects feature navigation and requests. Context changes must stay coherent across product clients.              |
| Generated API contract tied to sibling checkout  | HIGH        | Orval points outside the frontend repository to a relative backend OpenAPI file; generated outputs and backend changes can drift.                                              |
| Shared module-code to route mapping              | HIGH        | Backend module codes/permissions are translated by local frontend catalog/adapters; product catalog changes affect routes and navigation.                                      |
| Uneven persistence across feature routes         | HIGH        | Some visible screens use backend APIs while representative flows use local storage or mock/simulated records; migration boundaries require feature-by-feature verification.    |
| Accounting-specific components in shared folders | MEDIUM-HIGH | Accounting-entry/data-entry UI appears under shared UI and may be reused across accounting screens but is not necessarily neutral for future products.                         |
| Billing/PayMongo flow                            | MEDIUM-HIGH | Browser provider integration, backend billing endpoints, company context, and subscription UX form a multi-part flow.                                                          |
| PDF rendering packages and hosting runtime       | MEDIUM      | jsreport/Puppeteer are externalized and used in a Node route; deployment platform/runtime compatibility matters.                                                               |
| README/config deployment drift                   | LOW         | Staging auto-deployment is now codified in `.github/workflows/deploy-staging.yml` using PM2 (`gr8booksneo-frontend-staging`) and Corepack pnpm on Windows self-hosted runners. |
| Frontend tests and automation coverage           | MEDIUM      | Few tests/configs found and no test script; behavioral regressions in extraction may not be caught by repository automation.                                                   |

## 21. Areas That Appear More Independently Extractable

These are candidate seams suggested by current code organization, not an extraction plan:

- Public landing pages and static/legal content have fewer apparent dependencies on company/branch business state.
- Some self-contained client utilities (barcode rendering, generic export formatting, basic controls) have localized package/API needs.
- Report rendering is already behind a dedicated Next route/service boundary, although it depends on Node packages and report data contracts.
- Some feature UI folders are organized by bounded feature and use dedicated services/hooks; their actual backend coverage must be confirmed before treating them as standalone.

## 22. Areas Requiring Careful Migration

- Auth cookie, OAuth, session hydration, generic BFF, and auth-expired handling.
- Main shell, company/branch context, backend profile/module adapter, route catalog, and cache reset behavior.
- Generated OpenAPI schemas/clients and the cross-repository generation workflow.
- Shared accounting-entry/data-entry UI and any cross-feature form/mapping logic.
- Billing/onboarding and PayMongo interaction, including which actions are backend-authoritative.
- Local-storage and mock-backed transaction flows, because their current persistence may be browser-only.
- Next API route handlers for backend proxying, report rendering, and exchange rates, including deployment runtime needs.

## 23. Unknowns and Questions Requiring Decisions

This repository does not answer:

- Production hosting architecture topology (staging is standardized on PM2 + IIS on Windows; production topology remains to be confirmed).
- Which local/mock feature flows are temporary prototypes versus supported offline/local-only behavior?
- What is the intended source-of-truth and versioning workflow for the OpenAPI file shared with the backend repository?
- Which frontend features are expected to be available across all future products, and which are Accounting & Inventory-only despite current placement under `shared`?
- How should company/branch selection and product switching appear when multiple future products are enabled for one company/user?
- Which billing/plan screens are live against production endpoints versus mock/demo routes?
- Are there externally managed frontend test/e2e suites not represented in this repository?
- Is Payroll or CRM UI planned in this repository or in separate frontend repositories?

These require product, operational, or backend decisions; no future target architecture is inferred in this report.

## 24. Files Reviewed

Representative files and directories inspected (not an exhaustive file dump):

- Root/config: `AGENTS.md`, `README.md`, `package.json`, `next.config.ts`, `tsconfig.json`, `tsconfig.build.json`, `proxy.ts`, `orval.config.ts`, `.env.example`, `env.staging.example`, `ecosystem.config.cjs`, `web.config`, `.github/workflows/deploy-staging.yml`.
- Routes/layout: `app/layout.tsx`, route groups under `app/(auth)`, `app/(auth-callback)`, `app/(landing-page)`, `app/(modules)`, workspace/master/account/onboarding/billing routes, and representative purchasing/dashboard pages.
- API handlers: `app/api/backend/[...path]/route.ts`, auth login/logout/me/session/context/Google handlers, `app/api/customize-report/render/route.ts`, `app/api/exchange-rates/route.ts`.
- Shared frontend architecture: `app/src/platform/app-shell/ui/AppProviders.tsx`, `app/src/shared/ui/main-layout`, `app/src/platform/app-shell/hooks/app/useAppStore.ts`, shared auth/API services, `app/src/shared/data/modules/ModuleCatalogData.ts`, `UserModuleNavigationAdapter.ts`.
- Domain examples: purchasing request/order UI/hooks/services/validation; billing/onboarding services; bank reconciliation service/data; post-dated-check storage; representative inventory local-data adapters; OCR mapper/service areas.
- Generated API: `app/src/generated/api` representative endpoint, schema, and React Query output.
- Documentation and automation: selected `docs/*.md`, `.github/workflows/*` (including `deploy-staging.yml`).
