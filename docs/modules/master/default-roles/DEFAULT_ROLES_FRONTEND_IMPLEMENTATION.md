# Gr8Books Neo - Super Admin Default Roles: Frontend Design Implementation

## 1. Purpose

The **Default Roles** module in Super Admin allows platform administrators to define and maintain reusable company role templates. Administrators can specify:

1. **Role Information:** Role name, description, and active/inactive status.
2. **System & Module Access:** Support for **multiple systems** (e.g., Accounting, Purchasing, Operations, Sales & Inventory simultaneously), their assigned modules, and granular permission actions for each module.
3. **Company Applicability:** The target scope of companies the default role applies to (`All Companies`, `New Companies Only`, or `Selected Companies`).

This module establishes a clean, simple, and intuitive frontend UI/UX aligned with Gr8Books Neo's existing Super Admin architecture (Plan and Packages, System Maintenance) and permission patterns (Role Management).

---

## 2. UI Flow

```
Super Admin Sidebar
    ↓
Default Roles List Page (/master/default-roles)
    ↓ (Click "+ Create Default Role" or "Edit" on a role row)
Default Role Form Page (/master/default-roles/add or /master/default-roles/edit/[recordId])
    ↓
Section 1 — Role Information
    • Role Name *
    • Description
    • Status (Active / Inactive)
    ↓
Section 2 — System & Module Access
    • Select Systems * (Choose one or multiple systems: Accounting, Purchasing, Sales & Inventory, Operations)
        ↓
    • Dynamically loads modules across all selected systems with system tabs
        ↓
    • Select Modules (via checkbox or [Select All Modules] / [Select Tab Modules])
        ↓
    • Configure Granular Permission Actions (Read Only / View, Create, Update, Cancel, Uncancel, Print/Export)
    ↓
Section 3 — Company Applicability
    • ( ) All Companies → Displays informational notice for platform-wide coverage
    • ( ) New Companies Only → Displays informational notice for future onboarding
    • ( ) Selected Companies → Displays searchable multi-select company selector with chips
    ↓
Role Summary Card (compact recap of Role, Systems, Modules, and Applicability)
    ↓
Save Default Role
    ↓ (Validated & persisted to local prototype state with success toast)
Redirect back to Default Roles List (/master/default-roles)
```

---

## 3. Routes Created

| Route | Purpose | Page Component |
|---|---|---|
| `/master/default-roles` | Default Roles list page with table, metrics, search, and filters | `MasterDefaultRoleListPage` |
| `/master/default-roles/add` | Create Default Role form | `MasterDefaultRoleFormPage (mode="add")` |
| `/master/default-roles/edit/[recordId]` | Edit existing Default Role form | `MasterDefaultRoleFormPage (mode="edit")` |
| `/master/default-roles/view/[recordId]` | Read-only view of Default Role | `MasterDefaultRoleFormPage (mode="view")` |

---

## 4. Components Created

| File | Type | Description |
|---|---|---|
| `app/src/platform/master/ui/default-roles/MasterDefaultRoleListPage.tsx` | Page UI | Header, metric summary cards, and table container. |
| `app/src/platform/master/ui/default-roles/MasterDefaultRoleTable.tsx` | Table UI | TanStack table integration with one-row toolbar (search, system filter, applicability filter, status filter, export, column visibility, reset). |
| `app/src/platform/master/ui/default-roles/MasterDefaultRoleTableRow.tsx` | Row UI | Table row rendering role name, systems badge/summary, module count badge, single-row applicability badge (iconless), compact company representation, status badge (iconless), and `ModuleActionMenu`. |
| `app/src/platform/master/ui/default-roles/MasterDefaultRoleFormPage.tsx` | Form UI | 3-section unified form for Create, Edit, and View modes with multi-system selector, form summary, and validation displays. |
| `app/src/platform/master/ui/default-roles/MasterDefaultRolePermissionsSelector.tsx` | Permission UI | Multi-system module permissions editor with system tabs, module checkboxes, and individual action toggles. |
| `app/src/platform/master/ui/default-roles/MasterDefaultRoleCompanySelector.tsx` | Selector UI | Searchable multi-select company selector with instant search filtering, checkboxes, selected chips with removal tags, and validation feedback. |
| `app/src/platform/master/ui/default-roles/MasterDefaultRoleBadges.tsx` | Display UI | Clean status and applicability badges (with background highlighting, iconless), and compact company formatters. |
| `app/src/platform/master/hooks/default-roles/useMasterDefaultRoleListPage.ts` | Hook | List state, search, multi-system filter logic, table model, summary statistics, and status toggling. |
| `app/src/platform/master/hooks/default-roles/useMasterDefaultRoleFormPage.ts` | Hook | Form state management, multi-system selection handlers, module reconciliation, validation execution, and prototype storage integration. |
| `app/src/platform/master/services/default-roles/MasterDefaultRoleService.ts` | Service | Mock storage service reading and writing to browser storage with initial mock data fallback and migration support. |
| `app/src/platform/master/validations/default-roles/MasterDefaultRoleValidation.ts` | Validation | Validates required role name, at least one system selection, module selection with at least one action, and company selection when applicable. |
| `app/src/platform/master/data/default-roles/MasterDefaultRoleMockData.ts` | Mock Data | Seed systems, system modules, companies, and 5 initial default roles (including multi-system roles). |
| `app/src/platform/master/constants/default-roles/MasterDefaultRoleConstants.ts` | Constants | Route paths, permission action definitions, applicability options, and filter constants. |
| `app/src/platform/master/types/default-roles/MasterDefaultRoleTypes.ts` | Types | TypeScript interfaces for default roles, permissions, form values, and options. |

---

## 5. Components Reused

The implementation reuses the Gr8Books Neo design system components and conventions:

- `ModuleHeader`: Reusable card-variant module header with eyebrow, title, description, and action button slot.
- `ModuleTable`: Standard responsive data table with pagination, sync status indicator, and empty state.
- `ModuleTableToolbar`: One-row toolbar container matching Plan and Packages and System Maintenance.
- `ModuleTableSearch`: Standard search input with clear button.
- `ModuleTableFilterSelect`: Standard filter dropdown select with consistent styling.
- `ModuleTableColumnVisibilityButton`: Column visibility dropdown.
- `ModuleTableExportButton`: Standard table export utility.
- `ModuleTableResetButton`: Reset filters and refresh button.
- `ModuleActionMenu`: Dropdown menu with portal rendering for row actions (View, Edit, Activate/Deactivate).
- `ModuleFormField`, `ModuleInputDefaultClassName`, `ModuleSelectDefaultClassName`: Standard form labels, required asterisks, and inputs.
- `AppRadioGroup`: Accessible radio cards with titles, descriptions, and active outline styling.
- `AppSkeleton`: Loading skeleton placeholders.
- `ModuleNotFound`: Fallback not-found screen when navigating to non-existent role records.

---

## 6. Types and Models Used

```ts
export type MasterDefaultRoleApplicability = "ALL" | "NEW_ONLY" | "SELECTED";
export type MasterDefaultRoleStatus = "ACTIVE" | "INACTIVE";

export type MasterDefaultRolePermissionAction =
  | "view"
  | "create"
  | "update"
  | "cancel"
  | "uncancel"
  | "export";

export type MasterDefaultRoleModulePermission = {
  moduleId: number | string;
  moduleCode: string;
  moduleName: string;
  systemCode?: string;
  actions: MasterDefaultRolePermissionAction[];
};

export type MasterDefaultRoleRecord = {
  id: string;
  name: string;
  description: string;
  systemCodes: string[];
  systemNames: string[];
  moduleCount: number;
  modules: MasterDefaultRoleModulePermission[];
  applicability: MasterDefaultRoleApplicability;
  selectedCompanyIds: string[];
  selectedCompanyNames: string[];
  status: MasterDefaultRoleStatus;
  createdAt: string;
  updatedAt: string;
};
```

---

## 7. Mock Data Structure

Mock data is stored in `app/src/platform/master/data/default-roles/MasterDefaultRoleMockData.ts`:

- **Systems (`MockMasterSystems`):**
  - `ACCOUNTING` ("Accounting"): 9 modules (Chart of Accounts, Accounts Payable, Accounts Receivable, Cash Management, Bank Reconciliation, General Ledger, Credit & Debit Memo, Fixed Assets, Budget Management).
  - `PURCHASING` ("Purchasing"): 6 modules (Purchase Request, Canvass Form, Purchase Order, Goods Receipt, Receiving Report, Advances to Suppliers).
  - `SALES_INVENTORY` ("Sales & Inventory"): 8 modules (Sales Quotation, Sales Order, Sales Invoice, Delivery Receipt, Pick List, Goods Issue, Material Request, Inventory Count).
  - `OPERATIONS` ("Operations & Administration"): 4 modules (Branch Maintenance, Warehouse Access, Delivery Vehicle Management, Audit Logs).
- **Companies (`MockMasterCompanies`):**
  - Integr8 Software (`INT-8`)
  - ABC Corporation (`ABC-CORP`)
  - XYZ Trading (`XYZ-TRD`)
  - Sample Company (`SAMPLE-CO`)
  - Apex Global Logistics (`APEX-LOG`)
  - Horizon Retailers Inc. (`HORIZON-RTL`)
  - Metro Pacific Distributors (`METRO-PAC`)
- **Initial Roles (`InitialMasterDefaultRoles`):**
  - Accountant (Accounting, 8 modules, All Companies, Active)
  - Purchasing Officer (Purchasing, 4 modules, New Companies Only, Active)
  - Branch Manager (Cross-system: Operations + Purchasing, 6 modules, Selected Companies [3 companies], Active)
  - Inventory Specialist (Sales & Inventory, 6 modules, All Companies, Active)
  - External Auditor (Cross-system: Accounting + Operations, 5 modules, Selected Companies [2 companies], Inactive)

---

## 8. Multi-System → Module Behavior

- Modules are **never hardcoded** in JSX.
- Administrators can select **one or multiple systems** simultaneously via toggle buttons with checkboxes.
- Selecting multiple systems dynamically brings in all modules from the chosen systems.
- When multiple systems are active, `MasterDefaultRolePermissionsSelector` presents:
  - System tab switcher: `[ All Systems ]`, `[ Accounting (8/9) ]`, `[ Purchasing (4/6) ]`.
  - Grouped table rows labeled with their respective system.
  - Tab-level or all-systems selection: `[ Select All Modules ]` / `[ Select Tab Modules ]`.
- If an administrator deselects a system from the system pills, its assigned modules are cleanly pruned from the role draft.

---

## 9. Permission Selection Behavior

- Action vocabulary aligns directly with Gr8Books Neo's permission model:
  - **Read Only** (`view`)
  - **Create** (`create`)
  - **Update** (`update`)
  - **Cancel** (`cancel`)
  - **Uncancel** (`uncancel`)
  - **Print/Export** (`export`)
- **Header Permission Buttons (`ALL`, `READ ONLY`, `CREATE`, `UPDATE`, `CANCEL`, `UNCANCEL`, `PRINT/EXPORT`):**
  - Interactive header buttons allow Super Admin to toggle entire columns in one click rather than selecting one by one.
  - The `ALL` header button toggles all permissions across all visible modules.
  - Column buttons (`READ ONLY`, `CREATE`, etc.) toggle that specific action across all eligible modules in the active view.
  - Each header button reflects its column state: checked (all selected), partial/amber (some selected), or unchecked.
- **Row-Level `ALL` Check Cells:**
  - Each module row features an `ALL` check cell that enables or disables all supported actions for that individual module.
  - Displays checked (all actions enabled), partial/amber (partial actions enabled), or unchecked.
- **Granular Action Cells:**
  - Uses `PermissionCheckCell` with checked state (`permission-neutral-control`), partial state, and disabled dash (`—`) when an action is unsupported by a module.

---

## 10. Company Applicability Behavior

1. **All Companies:**
   - Hides the company selector.
   - Displays a blue informational notice explaining that the role will apply to all existing and future companies entitled to the selected systems.
2. **New Companies Only:**
   - Hides the company selector.
   - Displays an amber informational notice clarifying that the default role is designated for new companies during onboarding.
3. **Selected Companies:**
   - Displays the searchable multi-select company selector.
   - Administrator can search companies by name, code, or industry.
   - Checkboxes allow toggling individual companies.
   - Quick "Select All" and "Clear All" actions.
   - Selected companies appear as removable chips with an `×` button.
   - Validation ensures at least 1 company is chosen before saving.

---

## 11. Validation

Frontend validation runs on form submission:

1. **Role Name:** Must not be blank.
2. **Systems:** Must select at least 1 system.
3. **Modules:** Must select at least 1 module across the selected systems, and every selected module must have at least 1 permission action enabled.
4. **Company Applicability:** Must be specified (`ALL`, `NEW_ONLY`, or `SELECTED`).
5. **Selected Companies:** If applicability is `SELECTED`, at least 1 company must be selected.

Inline validation error messages appear below the affected controls, and a toast notification alerts the administrator to form issues.

---

## 12. Current Frontend-Only Limitations

- Role creation, updates, and status toggles persist in the browser's local storage (`localStorage`).
- Data is not yet persisted to PostgreSQL/Prisma.
- Company membership and branch role synchronization are not executed (as required by the frontend-only scope).
- Entitlement checks against tenant plans are simulated via mock systems.

---

## 13. Backend APIs That Will Eventually Be Required

*(For future implementation planning only; not implemented in this task)*

1. `GET /api/v1/master/default-roles`: Retrieve paginated default role templates with search and filtering.
2. `GET /api/v1/master/default-roles/:id`: Retrieve single default role template details.
3. `POST /api/v1/master/default-roles`: Create a new default role template supporting `systemCodes: string[]`.
4. `PATCH /api/v1/master/default-roles/:id`: Update an existing default role template.
5. `PATCH /api/v1/master/default-roles/:id/status`: Toggle active/inactive status.
6. `GET /api/v1/master/default-roles/systems`: Retrieve systems with their assigned modules and supported actions.
7. `GET /api/v1/master/default-roles/companies`: Retrieve tenant companies for the applicability selector.

---

## 14. Files Created and Modified

### Created Files:
- `app/src/platform/master/types/default-roles/MasterDefaultRoleTypes.ts`
- `app/src/platform/master/constants/default-roles/MasterDefaultRoleConstants.ts`
- `app/src/platform/master/data/default-roles/MasterDefaultRoleMockData.ts`
- `app/src/platform/master/services/default-roles/MasterDefaultRoleService.ts`
- `app/src/platform/master/validations/default-roles/MasterDefaultRoleValidation.ts`
- `app/src/platform/master/hooks/default-roles/useMasterDefaultRoleListPage.ts`
- `app/src/platform/master/hooks/default-roles/useMasterDefaultRoleFormPage.ts`
- `app/src/platform/master/ui/default-roles/MasterDefaultRoleBadges.tsx`
- `app/src/platform/master/ui/default-roles/MasterDefaultRoleCompanySelector.tsx`
- `app/src/platform/master/ui/default-roles/MasterDefaultRolePermissionsSelector.tsx`
- `app/src/platform/master/ui/default-roles/MasterDefaultRoleTableRow.tsx`
- `app/src/platform/master/ui/default-roles/MasterDefaultRoleTable.tsx`
- `app/src/platform/master/ui/default-roles/MasterDefaultRoleListPage.tsx`
- `app/src/platform/master/ui/default-roles/MasterDefaultRoleFormPage.tsx`
- `app/(platform)/master/default-roles/page.tsx`
- `app/(platform)/master/default-roles/add/page.tsx`
- `app/(platform)/master/default-roles/edit/[recordId]/page.tsx`
- `app/(platform)/master/default-roles/view/[recordId]/page.tsx`
- `docs/modules/master/default-roles/DEFAULT_ROLES_FRONTEND_IMPLEMENTATION.md`

### Modified Files:
- `app/src/platform/app-shell/data/main-layout/sidebar/SidebarNavigationData.ts` (added "Default Roles" to `MainMasterNavigationSections` with `user` icon)
- `app/src/platform/app-shell/hooks/useMainLayout.ts` (added `"master-default-roles-section"` to `DefaultExpandedKeys`)

---

## 15. Testing & Build Results

- **ESLint:** Ran on all created and modified files:
  ```bash
  npm run --silent lint -- <all_created_and_modified_files>
  # Exited with code 0 (0 errors, 0 warnings)
  ```
- **Git diff check:**
  ```bash
  git diff --check
  # Exited with code 0 (clean, no trailing whitespace or conflicts)
  ```
- **Pre-existing Repository Error Documented:**
  A pre-existing TypeScript issue exists in an unrelated file (`app/src/products/accounting/ui/system-administration/customized-reports/utils/CustomizeReportCodeUtils.ts:1:20 - error TS2307: Cannot find module 'bwip-js/browser'`). Per instructions, this unrelated file was not modified.
- **Backend Verification:**
  `gr8bookslite-backend` was completely untouched (no Prisma schema, migrations, controllers, or services changed).
