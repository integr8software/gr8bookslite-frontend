# Gr8Books Neo Frontend

## Setup

Clone and run the project locally:

```bash
git clone <your-repository-url>
cd gr8bookslite-frontend
pnpm install --frozen-lockfile
# Create .env.local with the frontend environment variables below.
pnpm dev
```

Open:

```txt
http://localhost:3001
```

Frontend API requests should target the backend through:

```txt
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000/api/v1
NEXT_PUBLIC_PAYMONGO_PUBLIC_KEY=pk_test_xxxxx
NEXT_PUBLIC_PAYMONGO_API_BASE_URL=https://api.paymongo.com/v1
```

### Staging Deployment & Environment

The staging environment is deployed automatically via GitHub Actions ([`.github/workflows/deploy-staging.yml`](.github/workflows/deploy-staging.yml)) on pushes to the `staging` branch. It runs on a self-hosted Windows runner hosting:

- PM2 process: `gr8booksneo-frontend-staging` at `I:\Gr8BooksNeo\apps\frontend` listening on port `3001`
- IIS reverse proxy (`web.config`) forwarding port 3001
- Pinned package management via Corepack pnpm (`corepack pnpm install --frozen-lockfile --prod=false`)
- Production Turbopack build (`corepack pnpm run build`)

See [Frontend Staging Deployment Workflow](docs/deployment/FRONTEND_STAGING_DEPLOYMENT_WORKFLOW.md) for full architecture and operational details.

For the company billing page, the frontend only uses the PayMongo public key to create a payment method in test mode. The backend remains the source of truth for plan loading, subscription creation, attachment, cancellation, and webhook-driven status updates.

## Frontend Stack

- `next` `16.2.9`
- `react` `19.2.4`
- `tailwindcss` `4`
- `zod`
- `axios`
- `@tanstack/react-query`
- `zustand`
- `react-hot-toast`
- `lucide-react`

## Shared Services Boilerplate

Shared frontend foundation lives in the workspace packages:

```txt
packages/src/shared/services/api/ApiClient.ts
packages/src/shared/services/app/QueryClient.ts
packages/src/platform/hooks/app-shell/app/useAppStore.ts
packages/src/platform/ui/app-shell/AppProviders.tsx
```

What each one is for:

- `ApiClient.ts`
  - shared Axios instance
  - uses `NEXT_PUBLIC_API_BASE_URL`
  - central place for request defaults and response error shaping

- `QueryClient.ts`
  - shared TanStack Query client factory
  - holds default cache and retry behavior

- `useAppStore.ts`
  - shared Zustand store boilerplate
  - currently includes `accessToken`, `activeCompanyId`, and `isSidebarOpen`

- `AppProviders.tsx`
  - mounts shared app providers
  - currently wraps the app in `QueryClientProvider`

Recommended usage:

- use `axios` for reusable API wrappers
- use `@tanstack/react-query` for cached server state such as session, profile, and company data
- use `zustand` for lightweight client state, not for form validation already handled by hooks and Zod

## Services And Features Implemented

- Login
  - responsive custom login screen
  - validation with Zod
  - form action flow using `useActionState`

- Sign Up
  - responsive custom signup screen
  - validation with Zod
  - form action flow using `useActionState`

- Forgot Password
  - reset request form
  - validation with Zod
  - server action flow

- OTP Verification
  - email entry step
  - 4-digit OTP verification
  - 5-minute resend timeout
  - resend protection
  - interactive OTP ring states
  - toast-based success and error feedback
  - verification and resend are backend-owned; do not rely on a mock OTP

## Scripts

```bash
pnpm dev
pnpm dev:turbo
pnpm build
pnpm start
pnpm lint
pnpm exec turbo run build
pnpm exec turbo run lint
```

`pnpm dev` uses Webpack because Turbopack currently crashes while compiling
the root route in development. Use `pnpm dev:turbo` to retry Turbopack after a
Next.js update. Stop the running server before switching commands.

Use Node.js 22 or newer and pnpm 11.25.0. The frontend root is both the pnpm
workspace root and the single Next.js app. Routes live in `app/`; source code
lives in `packages/src/`, grouped into `products` (Books, CRM, and
Payroll), `platform`, `shared`, and `public-site`. The shared folder also owns
generated API code. Product imports use `@gr8books/frontend/products/<product>/...`.
Turborepo runs the root build and lint scripts and caches their results.
The `dev` and `start` tasks remain uncached.

## Documentation

Start with `AGENTS.md` and `FRONTEND_MAP.md`. Current source lives in `packages/src/`; older discovery and reorganization reports record historical paths.

API contract updates run in order: backend `pnpm openapi:generate`, then frontend `pnpm api:generate`. Generated files under `packages/src/shared/generated/api/` are overwritten by Orval and must not be edited manually.

Verification: `pnpm lint`, `pnpm exec tsc --noEmit`, and `pnpm build`. This repository currently has no automated test script or test files; lint, type checks, and builds do not establish regression coverage.
