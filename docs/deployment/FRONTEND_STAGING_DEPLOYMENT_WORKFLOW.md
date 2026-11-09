# Frontend Staging Deployment Workflow & Architecture

**Repository:** `gr8bookslite-frontend`  
**Target Environment:** Staging (Self-Hosted Windows Runner)  
**Configuration Reference:** `.github/workflows/deploy-staging.yml`, `ecosystem.config.cjs`, `web.config`

---

## 1. Architecture Overview

Gr8Books Neo Frontend is a Next.js 16 App Router application built with React 19, TypeScript 5, and Tailwind CSS 4.

### Runtime and Hosting Topology

- **Host Server:** Windows Server (X64)
- **Deployment Directory:** `I:\Gr8BooksNeo\apps\frontend`
- **Process Manager:** PM2 daemon managing process `gr8booksneo-frontend-staging`
- **Internal Port:** `http://localhost:3001`
- **Reverse Proxy:** Microsoft IIS with URL Rewrite module (`web.config`), terminating SSL and forwarding traffic to port 3001 with preserved `HTTP_X_FORWARDED_HOST` and `HTTP_X_FORWARDED_PROTO` headers.
- **BFF (Backend-For-Frontend):** Next.js route handlers (`app/api/backend/[...path]/route.ts`) act as the reverse proxy for authenticated backend API requests, reading HttpOnly session cookies from the browser and injecting `Authorization: Bearer <token>` downstream to the backend REST API.

---

## 2. Package Management Standard: Corepack & pnpm

The frontend repository standardizes on **pnpm** (pinned via Corepack to `pnpm@11.25.0` in `package.json`).

### Why `--prod=false` is Required

During automated staging deployments, the deployment environment or runner may inherit `NODE_ENV=production`. Under standard pnpm behavior, `pnpm install` in a production environment skips `devDependencies`. However, Next.js build steps (`next build --turbopack`), TypeScript compilers (`typescript`), PostCSS/Tailwind (`@tailwindcss/postcss`, `tailwindcss`), and Turbopack (`turbo`) are listed under `devDependencies`.

Therefore, the deployment step explicitly runs:

```powershell
corepack pnpm install --frozen-lockfile --prod=false
```

This guarantees:

1. Strict adherence to `pnpm-lock.yaml` without unintended lockfile mutation.
2. Full installation of compilers, bundlers, and build-time devDependencies regardless of `NODE_ENV`.

---

## 3. GitHub Actions Auto-Deploy Pipeline

The auto-deployment pipeline is defined in [`.github/workflows/deploy-staging.yml`](file:///Volumes/MacMini4DevSSD/Developer/Projects/Gr8BooksLite/gr8bookslite-frontend/.github/workflows/deploy-staging.yml).

### Workflow Specification

```yaml
name: Deploy Frontend Staging

on:
  push:
    branches:
      - staging

concurrency:
  group: frontend-staging
  cancel-in-progress: false

jobs:
  deploy:
    runs-on:
      - self-hosted
      - Windows
      - X64
    timeout-minutes: 20

    defaults:
      run:
        shell: powershell

    steps:
      - name: Deploy frontend staging
        run: |
          $ErrorActionPreference = "Stop"

          function Assert-Success {
            param([string]$Step)
            if ($LASTEXITCODE -ne 0) {
              throw "$Step failed with exit code $LASTEXITCODE."
            }
          }

          Set-Location "I:\Gr8BooksNeo\apps\frontend"

          # 1. Checkout exact staging commit
          git fetch --no-tags origin staging:refs/remotes/origin/staging
          Assert-Success "Git fetch"

          git reset --hard $env:GITHUB_SHA
          Assert-Success "Git reset"

          $deployedSha = (git rev-parse HEAD).Trim()
          Assert-Success "Git rev-parse"

          if ($deployedSha -ne $env:GITHUB_SHA) {
            throw "Expected $env:GITHUB_SHA but checked out $deployedSha."
          }

          Write-Host "Deploying staging commit: $deployedSha"

          # 2. Stop frontend before build
          pm2 stop gr8booksneo-frontend-staging
          Assert-Success "Stop frontend"

          # 3. Install dependencies
          corepack pnpm install --frozen-lockfile --prod=false
          Assert-Success "Dependency installation"

          # 4. Build frontend
          corepack pnpm run build
          Assert-Success "Frontend build"

          # 5. Restart frontend after successful deployment
          pm2 startOrRestart ecosystem.config.cjs --update-env
          Assert-Success "PM2 restart"

          pm2 save
          Assert-Success "PM2 save"

          Write-Host "Frontend staging deployment completed successfully."
```

---

## 4. Pipeline Execution Steps & Safety Controls

| Step                    | Action                                                 | Safety Mechanism                                                                                                                          |
| ----------------------- | ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| **Concurrency Control** | `group: frontend-staging`, `cancel-in-progress: false` | Prevents concurrent deployment runs from colliding or interleaving file writes on the staging disk.                                       |
| **Timeout Limit**       | `timeout-minutes: 20`                                  | Guards against hanging processes or hung network calls.                                                                                   |
| **Error Trapping**      | `$ErrorActionPreference = "Stop"` and `Assert-Success` | Inspects `$LASTEXITCODE` after every native command (`git`, `pm2`, `corepack pnpm`), halting execution immediately on failure.            |
| **Commit Pinning**      | `git fetch` + `git reset --hard $env:GITHUB_SHA`       | Ensures the local checkout matches the exact SHA triggered by the GitHub push event, avoiding race conditions if new commits were pushed. |
| **Process Stop**        | `pm2 stop gr8booksneo-frontend-staging`                | Releases file locks on `.next/` and node modules before rebuilding assets.                                                                |
| **Dependency Install**  | `corepack pnpm install --frozen-lockfile --prod=false` | Ensures reliable, reproducible dependencies from `pnpm-lock.yaml` with build tooling included.                                            |
| **Production Build**    | `corepack pnpm run build`                              | Compiles optimized Next.js server and client bundles via Turbopack (`next build --turbopack`).                                            |
| **Process Restart**     | `pm2 startOrRestart ecosystem.config.cjs --update-env` | Reads `ecosystem.config.cjs`, updates environment variables, starts the service on port 3001, and persists PM2 state with `pm2 save`.     |

---

## 5. Architectural Parity with Backend Staging Deployment

The frontend staging deployment matches the exact conventions established in `gr8bookslite-backend/.github/workflows/deploy-staging.yml`:

| Attribute                | Frontend Staging                                 | Backend Staging                                  |
| ------------------------ | ------------------------------------------------ | ------------------------------------------------ |
| **Concurrency Group**    | `frontend-staging`                               | `backend-staging`                                |
| **Runner Target**        | `[self-hosted, Windows, X64]`                    | `[self-hosted, Windows, X64]`                    |
| **Path on Staging Host** | `I:\Gr8BooksNeo\apps\frontend`                   | `I:\Gr8BooksNeo\apps\backend-shared-dev`         |
| **Process Name**         | `gr8booksneo-frontend-staging`                   | `gr8booksneo-backend-shared-dev`                 |
| **Port**                 | `3001`                                           | `3002`                                           |
| **Web Server Proxy**     | IIS (`web.config`) rewrite to 3001               | IIS (`web.config`) rewrite to 3002               |
| **Package Tool**         | Corepack pnpm (`--frozen-lockfile --prod=false`) | Corepack pnpm (`--frozen-lockfile --prod=false`) |
| **Commit Validation**    | Verified `$env:GITHUB_SHA` match                 | Verified `$env:GITHUB_SHA` match                 |
| **Error Handling**       | PowerShell `Assert-Success`                      | PowerShell `Assert-Success`                      |

---

## 6. PM2 Configuration (`ecosystem.config.cjs`)

The PM2 process configuration for frontend staging is defined as:

```javascript
module.exports = {
  apps: [
    {
      name: "gr8booksneo-frontend-staging",
      cwd: "I:\\Gr8BooksNeo\\apps\\frontend",
      script: "node_modules\\next\\dist\\bin\\next",
      args: "start -p 3001",
      interpreter: "node",
      env: {
        NODE_ENV: "production",
        PORT: "3001",
      },
      autorestart: true,
      watch: false,
      max_restarts: 10,
      restart_delay: 3000,
    },
  ],
};
```

---

## 7. Troubleshooting & Verification

When troubleshooting staging deployments on the host runner:

### Check PM2 Status

```powershell
pm2 status
pm2 logs gr8booksneo-frontend-staging --lines 50
```

### Manual Restart / Reload

```powershell
Set-Location "I:\Gr8BooksNeo\apps\frontend"
pm2 startOrRestart ecosystem.config.cjs --update-env
pm2 save
```

### Inspect IIS Health

```powershell
Get-Service W3SVC
Test-NetConnection -ComputerName localhost -Port 3001
```
