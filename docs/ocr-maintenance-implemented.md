# OCR Maintenance Implementation Reference

Last Updated: 2026-09-15  
Target Environment: Gr8Books Neo Frontend (`gr8bookslite-frontend`) & Backend (`gr8bookslite-backend`)  
Status: **Backend Persistence Implemented & Verified**

---

## 1. Executive Summary

The **OCR Maintenance** module is a company-level administrative feature in Gr8Books Neo under **System Administration**. It empowers company accountants and administrators to configure document scanning rules, optical character recognition (OCR) review policies, confidence threshold sensitivities, and field-level extraction mappings across accounting transactions that receive external counterparty documents (e.g., Accounts Payable Vouchers, Goods Receipts, Petty Cash Vouchers, and Requests for Payment).

This document serves as the comprehensive reference for everything implemented, updated, and verified across both frontend and backend codebases, including the transition from initial prototype `localStorage` persistence to enterprise-grade **PostgreSQL + Prisma + NestJS** backend persistence.

---

## 2. Core Concepts & Business Rules

### 2.1 What is Confidence Threshold?
The **Confidence Threshold** (expressed as a percentage from 50% to 100%) represents the minimum certainty level the OCR engine must report for an extracted field to be considered acceptable:
- If OCR extraction confidence **≥ threshold**: The data is accepted with high certainty and qualifies for auto-fill according to the document's review policy.
- If OCR extraction confidence **< threshold**: The field is flagged with a low-confidence warning badge, requiring human visual verification before the transaction can be processed.

### 2.2 What is Auto-Fill?
The **Auto-Fill** toggle controls form population behavior upon scan completion:
- **Enabled (`true`)**: When OCR confidence meets or exceeds the field's threshold, the scanned value is automatically pasted directly into the transaction input field (e.g., Supplier Invoice #, Total Amount, TIN).
- **Disabled (`false`)**: The scanned value stays in the side-by-side document preview panel for manual transcription or confirmation, preventing unexpected automated input changes.

### 2.3 Review Policies
Three distinct review policies govern how strictly transactions must be reviewed before saving:
1. **Always Require Review**: A user must explicitly confirm all extracted fields regardless of confidence scores.
2. **Review Low-Confidence Fields**: Clean extractions where every active field meets its threshold are pre-populated; only low-confidence fields trigger warning highlights.
3. **Standard Review**: Applies default validation rules.

> [!IMPORTANT]
> **No Auto-Posting Rule**: OCR confidence and auto-fill govern extraction and form pre-population only. OCR never automatically approves, posts, or commits financial accounting entries to the ledger.

---

## 3. Implemented Features & UX Refinements

### 3.1 Master Slider & Batch Sync ("Option A" Game Sensitivity Model)
*User Requirement: Analogous to gaming sensitivity controls where a master sensitivity sets a uniform baseline while still permitting granular scope/zoom customization.*

- **Dynamic Master Slider**:
  - In `OcrMaintenanceGeneralForm.tsx`, changing the **Default Confidence Threshold** slider automatically cascades the new value down to **all configured field rules** in real time.
  - Helper copy communicates: *"Moving slider syncs all fields below"*.
- **"Apply to All Fields" Action**:
  - Located directly beside the master slider with a `SlidersHorizontal` icon.
  - Provides a single-click action to reset and force all active field thresholds to match the current default threshold, triggering an instant confirmation toast (`react-hot-toast`).
- **"Sync Default (X%)" Table Action**:
  - Located in `OcrMaintenanceFieldRulesTable.tsx` header alongside the "Enable All" and "Disable All" quick actions.
  - Allows the user to re-align all fields to the default threshold while working directly within the field rules matrix.
- **Granular Overrides Preserved**:
  - Admins can still independently tune specific high-risk fields (e.g., setting `Total Amount` and `VAT` to 98% while leaving `Remarks` at 70%).

### 3.2 Dynamic Confidence Column in Overview Table
*User Requirement: The table's Confidence column must reflect the true calculated average of active fields rather than a static default configuration value.*

- **Average Calculation Engine (`calculateFieldConfidenceStats`)**:
  - Located in `OcrMaintenanceData.ts`.
  - Calculates the arithmetic mean across all fields where `extractionEnabled === true`:
    $$\text{Average Threshold} = \frac{\sum \text{Active Field Thresholds}}{\text{Count of Active Fields}}$$
  - If no fields are active, safely falls back to the record's default baseline.
- **Clean Table Cell Display**:
  - Located in `OcrMaintenanceTableRow.tsx`.
  - Renders a color-coded percentage bar:
    - **Green (`bg-emerald-500`)**: $\ge 90\%$
    - **Sky Blue (`bg-skyblue`)**: $\ge 80\%$ and $< 90\%$
    - **Amber (`bg-amber-500`)**: $< 80\%$
  - Displays the clean average percentage (e.g., `86%`) without visual clutter or unnecessary subtext.
- **Accurate Column Sorting**:
  - In `useOcrMaintenanceListPage.ts`, the `defaultConfidenceThreshold` column definition uses an `accessorFn` computing `calculateFieldConfidenceStats(row.fieldRules).average`.
  - Clicking the **Confidence ↑↓** header correctly sorts table rows by their true dynamic average.

### 3.3 Streamlined Navigation
- Removed redundant `← Back to OCR Maintenance • [company name]` banner link from `OcrMaintenanceFormPage.tsx`.
- Form navigation relies on the top breadcrumbs and the standard **Cancel / Back** button at the footer.

### 3.4 Table Infrastructure Enhancements
- **Single Column Sorting**: Configured `enableMultiSort: false` with explicit TanStack `sortingFn: "alphanumeric"` and `basic` sorting routines.
- **Live Sync Status**: Integrated with `ModuleTableSyncStatus` displaying "Live • Updated" and sync timestamps.
- **Column Visibility & Ordering**: Full support for column visibility toggling, custom order persistence, and manual refresh in `ModuleTableToolbar`.

---

## 4. Backend Persistence & API Layer

### 4.1 Prisma Model: `OcrModuleConfig`
Mapped to `ocr_module_configs` table in PostgreSQL:
```prisma
model OcrModuleConfig {
  id                         String   @id @default(uuid()) @db.Uuid
  companyId                  Int      @map("company_id")
  moduleCode                 String   @map("module_code") @db.VarChar(30)
  moduleName                 String   @map("module_name") @db.VarChar(120)
  documentType               String   @map("document_type") @db.VarChar(150)
  category                   String   @db.VarChar(80)
  ocrEnabled                 Boolean  @default(true) @map("ocr_enabled")
  reviewPolicy               String   @default("Always Require Review") @map("review_policy") @db.VarChar(60)
  defaultConfidenceThreshold Int      @default(85) @map("default_confidence_threshold")
  extractLineItems           Boolean  @default(true) @map("extract_line_items")
  status                     String   @default("Active") @db.VarChar(30)
  fieldRules                 Json     @map("field_rules")
  createdByUserId            Int?     @map("created_by_user_id")
  updatedByUserId            Int?     @map("updated_by_user_id")
  createdAt                  DateTime @default(now()) @map("created_at")
  updatedAt                  DateTime @updatedAt @map("updated_at")
  company                    Company  @relation(fields: [companyId], references: [id], onDelete: Cascade)

  @@unique([companyId, moduleCode], map: "ocr_module_configs_company_id_module_code_key")
  @@map("ocr_module_configs")
}
```
*Note: Composite unique index on `(company_id, module_code)` indexes `company_id` as the leading column, preventing duplicate/redundant indexes.*

### 4.2 REST Endpoints (`/api/v1/system-administration/ocr-maintenance`)
- `GET /` — List all configurations for active company (lazy-initializes system defaults if empty).
- `GET /:id` — Retrieve single module configuration.
- `POST /` — Create new module configuration.
- `PUT /:id` — Update existing module configuration.
- `PATCH /:id/status` — Toggle status (`Active` / `Inactive`).
- `DELETE /:id` — Delete module configuration.
- `POST /reset` — Reset company's configurations to default seed configurations.

### 4.3 Tenancy & Security
- `companyId` is resolved exclusively server-side via `getActiveCompanyId(user)`.
- Verified with `ensureActiveCompanyAccess(this.prisma, user, companyId)`.
- Modifying actions require company administrator access via `ensureActiveCompanyAdminAccess(...)`.

### 4.4 Removal of `localStorage` as Source of Truth
- `useOcrMaintenance.ts` has been refactored to consume `OcrMaintenanceApi.ts` using the application's shared `ApiClient`.
- Local storage read/write routines (`loadOcrRecordsFromStorage`, `saveOcrRecordsToStorage`) were eliminated to prevent competing persistence states.
- Switching companies dynamically re-fetches that company's configurations from the database.

---

## 5. File Inventory

### 5.1 Frontend (`gr8bookslite-frontend`)

| File Path | Role | Key Implementations |
| :--- | :--- | :--- |
| `app/src/products/accounting/services/system-administration/ocr-maintenance/OcrMaintenanceApi.ts` | API client service | Complete REST client for backend endpoints via `ApiClient`. |
| `app/src/products/accounting/hooks/system-administration/ocr-maintenance/useOcrMaintenance.ts` | State hook | Asynchronous backend API integration, company switching re-fetch, real loading states. |
| `app/src/products/accounting/data/system-administration/ocr-maintenance/OcrMaintenanceData.ts` | Calculation helpers | Pure math helpers (`calculateFieldConfidenceStats`, `calculateOcrStatistics`); removed dead localStorage code. |
| `app/src/products/accounting/ui/system-administration/ocr-maintenance/OcrMaintenanceTableRow.tsx` | Table row UI | Dynamic average confidence cell with color-coded progress bar. |
| `app/src/products/accounting/hooks/system-administration/ocr-maintenance/useOcrMaintenanceListPage.ts` | List table hook | `accessorFn` for dynamic confidence sorting, extracted `DEFAULT_FILTER_VALUE` constants. |
| `app/src/products/accounting/hooks/system-administration/ocr-maintenance/useOcrMaintenanceFormPage.ts` | Form logic hook | Master slider auto-sync, batch apply threshold with toast notifications. |
| `app/src/products/accounting/ui/system-administration/ocr-maintenance/OcrMaintenanceGeneralForm.tsx` | General config card | Master slider with sync helper text and "Apply to All Fields" button. |
| `app/src/products/accounting/ui/system-administration/ocr-maintenance/OcrMaintenanceFieldRulesTable.tsx` | Field matrix card | "Sync Default (X%)" batch action button alongside Enable/Disable All. |
| `app/src/products/accounting/ui/system-administration/ocr-maintenance/OcrMaintenanceFormPage.tsx` | Form container | Removed redundant back-link; connected master slider sync props. |

### 5.2 Backend (`gr8bookslite-backend`)

| File Path | Role | Key Implementations |
| :--- | :--- | :--- |
| `prisma/schema.prisma` | Schema definition | Added `OcrModuleConfig` model and `Company.ocrModuleConfigs` relation. |
| `prisma/migrations/20260915150000_add_ocr_module_configs/migration.sql` | Migration SQL | Created `ocr_module_configs` table and unique index. |
| `src/modules/system-administration/ocr-maintenance/ocr-maintenance.module.ts` | Module definition | Registered controller, service, PrismaModule. |
| `src/modules/system-administration/ocr-maintenance/ocr-maintenance.controller.ts` | Controller | REST endpoints with `JwtAuthGuard` and Swagger annotations. |
| `src/modules/system-administration/ocr-maintenance/ocr-maintenance.service.ts` | Service | Company isolation, lazy seeding, CRUD, error handling. |
| `src/modules/system-administration/ocr-maintenance/ocr-maintenance.service.spec.ts` | Unit tests | 10 unit tests for service isolation, lazy seed, permissions. |
| `src/modules/system-administration/ocr-maintenance/dto/save-ocr-module-config.dto.ts` | DTO validation | Strict bounds on thresholds (50-100), categories, review policies. |
| `src/modules/system-administration/ocr-maintenance/dto/save-ocr-module-config.dto.spec.ts` | DTO tests | 8 unit tests for DTO validation boundaries. |
| `src/modules/system-administration/ocr-maintenance/defaults/ocr-maintenance.defaults.ts` | Baseline defaults | System configurations for APV, GR, PCV, RFP, SI. |
| `src/modules/system-administration/ocr-maintenance/ocr-maintenance-implemented.md` | Documentation | Comprehensive backend reference documentation. |
| `src/app.module.ts` | App root module | Registered `OcrMaintenanceModule`. |

---

## 6. Verification & Quality Assurance

All layers have been verified:

```bash
# Backend Database Status (Up to date, migration deployed)
npm run db:status:local

# Backend Jest Unit Tests (18 passed, 2 suites)
npm test -- src/modules/system-administration/ocr-maintenance

# Backend TypeScript Type Check (0 errors)
npm run typecheck

# Backend ESLint (0 errors, 0 warnings)
npx eslint src/modules/system-administration/ocr-maintenance

# Frontend ESLint (0 errors, 0 warnings)
npx eslint app/src/products/accounting/services/system-administration/ocr-maintenance/ \
           app/src/products/accounting/hooks/system-administration/ocr-maintenance/ \
           app/src/products/accounting/data/system-administration/ocr-maintenance/ \
           app/src/products/accounting/ui/system-administration/ocr-maintenance/

# Frontend TypeScript Check (0 errors in OCR codebase)
npx tsc -p tsconfig.json
```
