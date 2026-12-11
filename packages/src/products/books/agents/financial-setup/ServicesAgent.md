# Services Module Guide

Use this guide when implementing the Services module as a new Financial Setup feature. Follow the structure and conventions in:

- `gr8bookslite-frontend/AGENTS.md`
- `gr8bookslite-frontend/FRONTEND_MAP.md`
- `gr8bookslite-backend/docs/agents/ARCHITECTURE_MODULARITY_GUIDE.md`
- `gr8bookslite-frontend/app/books/financial-setup/payment-terms/`
- `gr8bookslite-frontend/packages/src/products/books/ui/financial-setup/payment-terms/`
- `gr8bookslite-frontend/packages/src/products/books/ui/financial-setup/bank-accounts/`

## Purpose

Services lets users maintain sellable service records used by Sales and service-related transactions. Each service has its own accounting setup so revenue posting can resolve to either an automatically generated Chart of Accounts record or an existing active posting account.

The module belongs under Financial Setup and should appear after Bank Accounts in navigation.

## Canonical Module Identity

Recommended module identity:

| Area | Value |
| --- | --- |
| Display label | `Services` |
| Feature slug | `services` |
| Route | `/financial-setup/services` |
| Backend path | `/api/v1/financial-setup/services` |
| Permission/module code | `SM` unless a different code is already reserved |
| Sidebar key | `financial-setup-services` |
| Frontend access key | `maintenance.servicesMaintenance` |

Keep this identity synchronized in all frontend and backend catalogs. Do not create a parallel `maintenance/services` root.

## Fields

Primary fields:

| Field | Required | Notes |
| --- | ---: | --- |
| Name | Yes | Unique per active company, normalized for whitespace/case duplicate checks. |
| Description | No | Plain text, max length should match other maintenance drawers, recommended 500. |
| Status | Yes | `Active` or `Inactive`, using the shared maintenance status switch. |

Accounting Setup tab:

| Field | Required | Notes |
| --- | ---: | --- |
| Account setup mode | Yes | `Generate Account Automatically` or `Select Existing Account`. |
| Revenue account | Yes when selected existing | Use advanced dropdown for active revenue posting accounts. |
| Generated/selected account title | Yes | Display the resolved COA title in all modes. |

Automatic account title format:

```text
[Name]
```

For configured services, this is still where the selected existing account title is shown.

## Accounting Rules

Services owns the service-to-revenue-account setup. Transaction modules should post using the resolved Chart of Accounts ID returned by the backend, not by rebuilding account names in the frontend.

Automatic setup:

1. Find the active company system account group under `Service Revenues`.
2. Generate the next child posting account under that group.
3. Create a Chart of Accounts record with account title matching the service name.
4. Link the service record to the generated COA ID.
5. Keep generated account status synchronized with service status.
6. When the service name changes, rename the generated account to the same name.

Select existing setup:

1. User selects an existing active posting account from `Service Revenues`.
2. Store the selected `revenueCoaId` on the service record.
3. Do not rename the selected account when the service name changes.
4. Do not deactivate the selected account when the service is inactivated.
5. Display the selected account's account title in the Accounting Setup tab and list/detail views.

Validation:

- Selected revenue account must belong to the active company.
- Selected revenue account must be active, a posting account, and under `Service Revenues`.
- Automatic generation requires the `Service Revenues` system account group to exist.
- Service names must be unique per company among non-deleted services.
- Inactive services must not be offered as normal transaction choices.

## Frontend Files

Follow the Payment Terms drawer/list structure, not route-heavy add/edit/view pages, unless the project has already moved Financial Setup modules to full-page forms by the time this is implemented.

Routes:

```text
app/books/financial-setup/services/page.tsx
```

Source folders:

```text
packages/src/products/books/ui/financial-setup/services/
  ServicesListPage.tsx
  ServicesHeader.tsx
  ServicesStatisticCards.tsx
  ServicesTable.tsx
  ServicesTableRow.tsx
  ServicesTableFilters.tsx
  ServicesDrawer.tsx
  ServicesFields.tsx
  ServicesAccountingSetupTab.tsx

packages/src/products/books/hooks/financial-setup/services/
  useServices.ts
  useServicesListPage.ts
  useServicesFormPage.ts
  useServicesTable.ts

packages/src/products/books/services/financial-setup/services/
  ServicesApi.ts
  ServicesQueryKeys.ts

packages/src/products/books/data/financial-setup/services/
  ServicesData.ts

packages/src/products/books/types/financial-setup/services/
  ServicesTypes.ts

packages/src/products/books/constants/financial-setup/services/
  ServicesConstants.ts

packages/src/products/books/validations/financial-setup/services/
  ServicesValidation.ts
```

The route file should stay thin:

```tsx
import { ServicesListPage } from "@/packages/src/products/books/ui/financial-setup/services/ServicesListPage";

export default function Page() {
  return <ServicesListPage />;
}
```

## Frontend UI Behavior

List page:

- Use the same overall composition as `PaymentTermsListPage`.
- Include `ModuleHeader`-style actions through the existing maintenance header pattern.
- Include statistic cards for total, active, inactive, automatically generated, and configured existing-account services.
- Use shared module table chrome and TanStack table state from hooks.
- Default status filter should align with the nearest financial maintenance module pattern.

Drawer:

- Use add, edit, and view modes.
- Use tabs for `Details` and `Accounting Setup`.
- Details tab contains Name, Description, and Status.
- Accounting Setup tab contains the setup mode selector and account dropdown/preview.
- Disable all inputs in view mode.
- Lock generated account code/title fields as readonly display fields.

Advanced dropdown:

- Use `packages/src/shared/ui/advanced-dropdown/`.
- Prefer `ChartAccountDropdown` when selecting an existing COA record because it already wraps `AppAdvancedDropdown` for account title/code display.
- Add an `addAction` labeled `Add Account Title`.
- The add action should open or navigate to Chart of Accounts creation with the parent context set to `Service Revenues` when that flow exists.
- If the direct add flow is not available yet, wire the action to the nearest existing Chart of Accounts add affordance and document the limitation in code comments sparingly.

Suggested dropdown behavior:

```tsx
<ChartAccountDropdown
  accounts={serviceRevenueAccountOptions}
  addAction={{
    label: "Add Account Title",
    onClick: openAddServiceRevenueAccount,
  }}
  disabled={isReadonly || values.accountSetupMode === "AUTO"}
  placeholder="--Select Revenue Account--"
  searchPlaceholder="Search account title or code"
  showSelectedDetails
  value={values.revenueCoaId}
  valueField="id"
  onChange={onRevenueAccountChange}
/>
```

## Frontend Catalog Updates

Update these when implementing:

- `packages/src/products/books/data/navigation/ModuleCatalogData.ts`
  - Add `SM: "/financial-setup/services"` to `MODULE_ROUTE_MAP`.
  - Add helper text for `maintenance-services`.
  - Insert `Services` after `Bank Accounts` in `MainModuleCatalogSections`.
- `packages/src/shared/ui/main-layout/sidebar/SidebarIcons.tsx`
  - Add icon mapping for `maintenance-services`.
- `packages/src/platform/services/auth/AuthContextCache.ts`
  - Add the services maintenance slug if the cache has an explicit maintenance module list.
- `packages/src/platform/data/app-shell/main-layout/sidebar/UserModuleNavigationAdapter.ts`
  - Add a compatibility mapping if backend/sidebar payloads may use stale or alternate service keys.
- `FRONTEND_MAP.md`
  - Add the new route and helper notes after implementation.

## Backend Files

Create a backend module under maintenance:

```text
src/modules/maintenance/services/
  services.module.ts
  services.controller.ts
  services.service.ts
  dto/
    create-service-maintenance.dto.ts
    update-service-maintenance.dto.ts
    update-service-maintenance-status.dto.ts
    get-service-maintenance-list-query.dto.ts
  mappers/
    service-maintenance.mapper.ts
  prisma/
    service-maintenance.include.ts
  types/
    service-maintenance.type.ts
  utils/
    service-maintenance-data.util.ts
    service-maintenance-account.util.ts
```

Register the module in `src/app.module.ts`.

Recommended controller path:

```ts
@Controller({
  path: "financial-setup/services",
  version: "1",
})
```

Recommended endpoints:

```text
GET    /api/v1/financial-setup/services
GET    /api/v1/financial-setup/services/:id
POST   /api/v1/financial-setup/services
PATCH  /api/v1/financial-setup/services/:id
PATCH  /api/v1/financial-setup/services/:id/status
GET    /api/v1/financial-setup/services/account-options
GET    /api/v1/financial-setup/services/next-account-code
```

`account-options` should return active selectable posting accounts under `Service Revenues` for the dropdown.

## Backend Contract

Recommended create/update request:

```ts
type SaveServiceMaintenanceRequest = {
  serviceName: string;
  description?: string | null;
  status?: "ACTIVE" | "INACTIVE";
  accountSetupMode: "AUTO" | "EXISTING";
  revenueCoaId?: string | null;
};
```

Recommended response:

```ts
type ServiceMaintenanceResponse = {
  id: string;
  serviceName: string;
  description: string;
  status: "ACTIVE" | "INACTIVE";
  accountSetupMode: "AUTO" | "EXISTING";
  revenueCoaId: string;
  revenueAccountCode: string;
  revenueAccountTitle: string;
  isGeneratedRevenueAccount: boolean;
  createdBy: string | null;
  createdAt: string;
  updatedBy: string | null;
  updatedAt: string | null;
};
```

Recommended list response:

```ts
type ServiceMaintenanceListResponse = {
  services: ServiceMaintenanceResponse[];
  statistics: {
    totalServices: number;
    activeServices: number;
    inactiveServices: number;
    automaticServices: number;
    configuredServices: number;
  };
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  permissions: {
    canView: boolean;
    canCreate: boolean;
    canUpdate: boolean;
    canExport: boolean;
    canImport: boolean;
  };
};
```

## Prisma Model Direction

Add a company-owned model similar to other maintenance master data. Exact naming can follow existing Prisma naming conventions at implementation time.

Suggested shape:

```prisma
model ServiceMaintenance {
  id                        BigInt             @id @default(autoincrement())
  companyId                 Int                @map("company_id")
  company                   Company            @relation(fields: [companyId], references: [id], onDelete: Cascade)
  revenueCoaId              BigInt             @map("revenue_coa_id")
  revenueCoa                ChartAccount       @relation(fields: [revenueCoaId], references: [id])
  serviceName               String             @map("service_name") @db.VarChar(150)
  description               String?            @db.VarChar(500)
  accountSetupMode          ServiceAccountSetupMode @default(AUTO) @map("account_setup_mode")
  isGeneratedRevenueAccount Boolean            @default(true) @map("is_generated_revenue_account")
  status                    ChartAccountStatus @default(ACTIVE)
  createdByUserId           Int?               @map("created_by_user_id")
  updatedByUserId           Int?               @map("updated_by_user_id")
  createdAt                 DateTime           @default(now()) @map("created_at")
  updatedAt                 DateTime           @updatedAt @map("updated_at")
  deletedAt                 DateTime?          @map("deleted_at")

  @@unique([companyId, serviceName], map: "services_maintenance_company_service_name_unique")
  @@index([companyId], map: "services_maintenance_company_id_idx")
  @@index([companyId, status], map: "services_maintenance_company_status_idx")
  @@index([revenueCoaId], map: "services_maintenance_revenue_coa_id_idx")
  @@map("services_maintenance")
}

enum ServiceAccountSetupMode {
  AUTO
  EXISTING
}
```

If the project prefers a shorter model name such as `Service`, ensure it does not conflict with Nest service class naming or existing sales service invoice terminology.

## Service Revenues COA Seed

The backend must have a system account group for `Service Revenues`.

Update the Chart of Accounts system group tags and defaults near:

- `src/modules/financial-setup/chart-of-accounts/utils/system-account-groups.util.ts`
- `src/modules/financial-setup/chart-of-accounts/seed/chart-of-accounts-defaults.seed.ts`
- `src/modules/financial-setup/chart-of-accounts/seed/chart-of-accounts-system-groups.seed.ts`

Suggested system tag:

```ts
serviceRevenues: "Service Revenues",
servicesRevenueParent: "Services Revenue Parent",
```

Suggested group definition:

```ts
services: {
  serviceRevenueParent: {
    accountGroupIncludes: SystemAccountGroupTags.servicesRevenueParent,
    requiredLevel: ChartAccountLevel.SUB2,
    accountType: ChartAccountType.REVENUE,
    accountNature: AccountNature.CREDIT,
  },
}
```

The exact account level should match the existing COA default hierarchy. The important rule is that generated service revenue accounts become posting accounts underneath `Service Revenues`.

## Backend Permission And Provisioning Updates

Because this adds platform module metadata, wire it through provisioning:

- `prisma/seeds/moduleCatalog.ts`
  - Add code `SM`, name `Services`, icon such as `receipt` or `settings`, type `Maintenance`.
- `prisma/seeds/moduleSystemCatalog.ts`
  - Insert `link('financial-setup-services', 'SM', '<icon>')` after Bank Accounts.
- `prisma/provisioning/provisioning.runner.ts`
  - Ensure module catalog/module system seeding already includes the updated catalogs.
- Permission checks in backend service should use `SM:${PermissionAction.*}`.
- Reserved company/admin roles should retain full access, matching Bank Accounts and Payment Terms.

If the module creates company-owned defaults, wire them through `prisma/company-bootstrap/company-bootstrap.registry.ts`. If it only creates records on user action, no default service records are required.

## Transaction Module Usage

Sales and service transaction modules should consume Services records as service options, especially Service Invoice.

Rules for transaction modules:

- Show active services only for normal selection.
- Store the selected service ID and backend-resolved revenue COA ID on transaction lines when posting requires historical accuracy.
- Do not rebuild generated account titles in transaction posting logic.
- Do not recalculate posted revenue accounts if the service is renamed later.
- If a selected service uses an existing configured account, post to that existing account.

## Import Scope

Initial implementation may skip import if not requested, but if import is added, match the Payment Terms and Bank Accounts import dialog patterns:

- Keep parsing/defaults in `data`.
- Keep validation in `validations`.
- Keep dialog orchestration in hooks.
- Do duplicate checks before calling the API.
- Let backend remain the authority for account generation and duplicate enforcement.

## Verification Checklist

Frontend:

- `npm run lint`
- `npm run build`
- Search for route/code omissions:

```bash
rg "services|Services|SM|maintenance.servicesMaintenance" packages/src/products/books app/books
```

Backend:

- `npm run typecheck`
- `npm test -- --runInBand`
- Run Prisma migration/provision checks required by the current branch workflow.
- Verify a clean company can resolve the `Service Revenues` parent before creating an automatic service account.

Behavior:

- Create active service with automatic account and confirm the generated title matches the service name.
- Create active service with selected existing revenue account and confirm the service displays that account title.
- Rename an automatic service and confirm generated COA title changes.
- Rename a configured service and confirm selected existing COA title does not change.
- Inactivate automatic service and confirm generated COA is inactivated.
- Inactivate configured service and confirm selected existing COA remains unchanged.
- Confirm Services appears after Bank Accounts in frontend and provisioned backend sidebar templates.
