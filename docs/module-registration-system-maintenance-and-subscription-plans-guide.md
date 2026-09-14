# Gr8Books Neo: Module Lifecycle, System Maintenance & Subscription Plan Guide

This document is the definitive guide on how modules are registered, assigned to systems, structured into sidebar templates, bundled into Subscription Plans, and materialized into company sidebars across Gr8Books Neo.

It also documents the root cause and permanent resolution for the Master Control Sidebar saving error (`400: A module can appear only once in the system sidebar`).

---

## 1. Architectural Overview & Separation of Concerns

Gr8Books Neo follows a multi-tiered SaaS modular architecture that cleanly separates module definitions, system groupings, commercial subscription plans, and company-level runtime rendering.

```mermaid
flowchart TD
    subgraph Layer 1: Module Identity
        M["Master Module Catalog (`modules` table)\nID, Code (e.g., OCR), Name, Icon, Category"]
    end

    subgraph Layer 2: System Maintenance
        MS["Module Systems (`module_systems` table)\ne.g., Accounting, Accounting & Inventory"]
        MSM["Module System Assignment (`module_system_modules`)\nWhich modules belong to which system"]
        MSS["System Sidebar Template (`module_system_sidebar`)\nHierarchical navigation tree: Sections, Containers, Links"]
    end

    subgraph Layer 3: Plan & Packages
        SP["Subscription Plans (`subscription_plans`)\ne.g., Basic, Professional, Enterprise"]
        SPS["Plan System Links (`subscription_plan_systems`)\nWhich systems are included in a plan"]
    end

    subgraph Layer 4: Tenant Company & User Runtime
        CS["Company Subscription (`company_subscriptions`)\nCompany selects Plan"]
        SB["Backend SidebarBuilder (`sidebar-builder.service.ts`)\nResolves Plan -> Systems -> Sidebar Templates"]
        PERM["Permission & Entitlement Filtering\nFilters by user role actions (e.g., OCR:view)"]
        CLIENT["Frontend Navigation (`UserModuleNavigationAdapter` -> `Sidebar.tsx`)\nRenders company sidebar navigation"]
    end

    M --> MSM
    MS --> MSM
    MS --> MSS
    MSM --> MSS
    MS --> SPS
    SP --> SPS
    SPS --> CS
    MSS --> SB
    CS --> SB
    SB --> PERM
    PERM --> CLIENT
```

### Key Responsibilities

| Layer | Responsibility | Owned In | Database Models |
| :--- | :--- | :--- | :--- |
| **1. Module Catalog** | Stable module identity, code, system permissions, base icon, category (`STANDARD` vs `ADDON`). | Master Control / Seeds | `modules`, `module_permissions` |
| **2. System Maintenance** | Grouping modules into logical systems (e.g., `ACCOUNTING`, `ACCOUNTING_AND_INVENTORY`) and defining default sidebar navigation tree templates. | Master Control → System Maintenance (`/master/module-systems`) | `module_systems`, `module_system_modules`, `module_system_sidebar` |
| **3. Plan & Packages** | Commercial packaging: pricing, billing intervals, discount tiers, and **which systems are included in each subscription plan**. | Master Control → Plan & Packages (`/master/subscription-plans`) | `subscription_plans`, `subscription_plan_systems` |
| **4. Company Subscription** | Company selects or is assigned a subscription plan. All company branches inherit this company-wide plan entitlement. | Company Billing / Superadmin Company Management | `company_subscriptions` |
| **5. Runtime Materialization** | Backend builds sidebar tree from active plan systems, applies user permissions, and delivers `authUser.userModules` to client. | Backend `SidebarBuilder` & Frontend `UserModuleNavigationAdapter` | In-memory materialized tree |

---

## 2. End-to-End Walkthrough: Adding a New Module (e.g. OCR Maintenance)

When a new module like **OCR Maintenance** is added to Gr8Books Neo, follow these 5 phases:

### Phase 1: Register the Module in Master Catalog (`modules`)

The module must exist in the database with its code, name, category, and permissions.

```sql
INSERT INTO "modules" ("code", "name", "description", "icon", "category", "type", "is_active", "created_at", "updated_at")
VALUES ('OCR', 'OCR Maintenance', 'Configure company-wide OCR rules and document recognition settings', 'scanLine', 'STANDARD', ARRAY['maintenance']::"ModuleType"[], true, NOW(), NOW());
```

And define its default view/manage permissions in `module_permissions` (e.g., `OCR:view`, `OCR:manage`).

---

### Phase 2: Assign the Module in System Maintenance (`Master Control → System Maintenance`)

1. Log in as a **Platform Superadmin**.
2. Navigate to **Master Control → System Maintenance** (`/master/module-systems`).
3. Click on the target system (e.g., **Accounting and Inventory**, ID: 2).
4. Click **Assign Modules** (or **Edit Modules**).
5. Locate **OCR Maintenance** in the module list, check the box, and save.
6. **Database Effect**: Creates a row in `module_system_modules`:
   - `systemId`: System ID
   - `moduleId`: Module ID for OCR
   - `isActive`: `true`

---

### Phase 3: Configure the System Sidebar Template

Once the module is assigned to a system, it must be placed into that system's sidebar template:

1. In **Master Control → System Maintenance**, open the system and click **Sidebar Template** (`/master/module-systems/:id/sidebar`).
2. If the module link is not positioned yet, the editor automatically adds unassigned module links at the bottom.
3. Drag and drop the **OCR Maintenance** item into the appropriate section (e.g., inside the **System Administration** section).
4. Select its preferred sidebar icon (e.g., `scanLine`).
5. Click **Save Sidebar**.

#### Critical System Sidebar Validation Rules
The backend (`module-systems.service.ts -> validateSidebarTree`) enforces strict integrity:
- **Maximum 3 Levels Depth**: `SECTION` (level 1) → `CONTAINER` (level 2) → `LINK` (level 3).
- **Unique Keys**: Every item in the sidebar must have a globally unique `key` string.
- **Strict 1-to-1 Module Bijection**:
  - Every active assigned module in `module_system_modules` **must** be included as a `LINK` item in the sidebar template.
  - **A module can appear ONLY ONCE in the sidebar template**. Duplicate links with the same `moduleId` will be rejected with HTTP 400.

---

### Phase 4: Bundle Systems into Plan & Packages

1. Navigate to **Master Control → Plan and Packages** (`/master/subscription-plans`).
2. Select a subscription plan (e.g., **Accounting + Inventory Plan** or **Enterprise Plan**).
3. Under **Included Systems**, ensure the target `ModuleSystem` (e.g., *Accounting and Inventory*) is checked/enabled.
4. **Database Effect**: Records an active relationship in `subscription_plan_systems`:
   - `subscriptionPlanId`: Plan ID
   - `systemId`: System ID
   - `isEnabled`: `true`

---

### Phase 5: Runtime Company Materialization & Client Rendering

When an end-user or tenant admin accesses the application:

1. **Company Subscription Check**:
   The backend retrieves the company's active subscription from `company_subscriptions`.
2. **Plan Systems Resolution**:
   The backend retrieves all active `ModuleSystem`s linked to that subscription plan via `subscription_plan_systems`.
3. **Template Tree Construction (`SidebarBuilder`)**:
   `SidebarBuilder.buildUserModules()` reads `module_system_sidebar` for all assigned systems.
4. **Permission & Entitlement Filtering**:
   If the user's role has permission to access the module (e.g., `OCR:view`), the module is retained in the tree; otherwise, it is omitted.
5. **Payload Delivery**:
   The filtered tree is returned in the auth payload as `authUser.userModules`.
6. **Client Navigation Adaptation**:
   In the frontend, `UserModuleNavigationAdapter.ts` converts `authUser.userModules` into `MainNavigationItem[]` consumed by `Sidebar.tsx`.

---

## 3. Early Prototype Discovery (Phase 1 Frontend Mode)

When developing a module in **Phase 1 (Frontend UI/UX prototype with mock data)** before database migrations, AWS integration, or backend endpoints are created:

- The module does not yet exist in the backend PostgreSQL `modules` table, so it will not appear in Master Control's live module assigner.
- To enable immediate end-to-end evaluation by product managers and testers, the frontend implements **three zero-backend discovery hooks**:

1. **Top Search Bar & Command Palette (`Search anything... / CTRL + K`)**:
   In `useMainLayout.ts`, `OCR Maintenance` is injected into `availableSearchItems`:
   ```typescript
   if (!items.some((item) => item.href.includes("/system-administration/ocr-maintenance"))) {
     items.push({
       key: "system-administration-ocr-maintenance",
       label: "OCR Maintenance",
       href: "/system-administration/ocr-maintenance",
       section: "System Administration",
       trail: ["System Administration", "OCR Maintenance"],
       accessKey: "settings",
       productKey: "core",
     });
   }
   ```
   Users can press `CTRL + K` or type `"ocr"` in the topbar to find and navigate to the module instantly.

2. **Company Sidebar Injection (`UserModuleNavigationAdapter.ts`)**:
   The adapter checks for any section matching `"system-administration"` (regardless of system prefix like `accounting_and_inventory-system-administration`) and injects the module link if not yet present in the active plan template.

3. **Access Permissions (`SidebarUtils.ts`)**:
   Allows `accessKey === "settings"` to pass access checks so company administrators have instant visibility.

Once the prototype is approved, transitioning to Phase 2 entails executing Phases 1 through 4 in Section 2 (inserting into `modules` and assigning through Master Control).

---

## 4. Analysis of the Master Sidebar 400 Error & Its Resolution

### The Error
```text
Nest] 8108 - 09/11/2026, 2:00:21 PM ERROR [GlobalExceptionFilter] PUT /api/v1/master/module-systems/2/sidebar failed with 400: A module can appear only once in the system sidebar.
BadRequestException: A module can appear only once in the system sidebar.
    at walk (gr8bookslite-backend/src/modules/master/module-systems/module-systems.service.ts:265:19)
```

### Root Cause
1. In the database seed catalog (`prisma/seeds/moduleSystemCatalog.ts`), the `AccountingSidebarTemplate` defined two links under the `Approval Management` section:
   - `system-administration-approval-setup` (mapped to module code `'AM'`)
   - `system-administration-approval-transactions` (also mapped to module code `'AM'`)
2. Both links resolved to the **same database module** (`moduleId: 70`, "Approval Management").
3. When saving the sidebar in Master Control, `PUT /api/v1/master/module-systems/2/sidebar` runs `validateSidebarTree`:
   ```typescript
   if (linkedModuleIds.has(item.moduleId)) {
     throw new BadRequestException('A module can appear only once in the system sidebar.');
   }
   linkedModuleIds.add(item.moduleId);
   ```
4. Because `moduleId: 70` was present on both items, the second item triggered the 400 error.
5. Furthermore, the frontend `UserModuleNavigationAdapter` was already designed to look for `system-administration-approval-management` and automatically expand it into two sub-items ("Approver Setup" and "Approval Transactions") on the client side. Having two separate LINK items in the master template was redundant and broke the 1-to-1 bijection rule.

### Permanent Resolution Applied
1. **Database Update**:
   - For System 1 (Accounting) and System 2 (Accounting and Inventory), removed the duplicate `system-administration-approval-transactions` row.
   - Updated the remaining row to `system-administration-approval-management` (label: "Approval Management", moduleId: 70).
2. **Seed Catalog Alignment**:
   - Updated `prisma/seeds/moduleSystemCatalog.ts` and `module-system-sidebar-catalog.spec.ts` so future seeds use a single `system-administration-approval-management` link.
3. **Frontend Defensive Deduplication**:
   - Enhanced `MasterModuleSystemSidebarData.ts` with `deduplicateSidebarModuleLinks()`: if any duplicate `moduleId` is ever encountered in a sidebar tree, the frontend will automatically deduplicate before saving, guaranteeing the Master Sidebar save never fails with 400.

---

## 5. Developer & Admin Checklist for Adding Future Modules

When introducing any new module to Gr8Books Neo, check off these steps:

- [ ] **1. Add Module Definition**: Insert into `modules` table (or seed) with unique `code` and `name`.
- [ ] **2. Add Module Permissions**: Define permissions in `module_permissions` (e.g., `CODE:view`, `CODE:create`, `CODE:edit`).
- [ ] **3. Assign to System(s)**: Go to **Master Control → System Maintenance → Assign Modules** to attach the module to the appropriate system (e.g., System 2: *Accounting and Inventory*).
- [ ] **4. Configure Sidebar Template**: In **Master Control → System Maintenance → Sidebar**, position the module link in the appropriate section. Ensure the module is linked **only once**.
- [ ] **5. Verify Plan Inclusion**: In **Master Control → Plan and Packages**, ensure the plan subscribed by companies includes the system.
- [ ] **6. Map Route in Frontend**: In `ModuleCatalogData.ts`, register the route path in `MODULE_ROUTE_MAP[CODE]` and configure access keys in `UserModuleNavigationAdapter.ts`.
- [ ] **7. Verify Multi-Branch & Company Scope**: Confirm that company-wide settings apply across all branches uniformly.
