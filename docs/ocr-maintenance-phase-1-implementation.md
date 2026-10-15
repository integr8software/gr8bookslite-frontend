# OCR Maintenance Phase 1 Implementation

Last updated: 2026-09-11  
Target Environment: Gr8Books Neo Frontend (`gr8bookslite-frontend`)  
Status: **Phase 1 Implementation Complete**

---

## 1. Implementation Summary

Phase 1 of the **OCR Maintenance** module has been implemented for Gr8Books Neo as a production-grade frontend prototype.

The module provides a company-level administrative console under **System Administration** where company admins and accounting officers configure OCR extraction rules, review policies, confidence thresholds, and field-level mappings across supported document types (prioritizing documents entering Neo from external counterparties, such as Supplier Invoices, Delivery Receipts, Cash Slips, and Billing Statements).

All configurations are strictly scoped to the **whole company** (`activeCompanyId`). Switching branches in the application shell leaves the active OCR configuration identical and intact.

---

## 2. Scope

### What Phase 1 Includes:
- Full responsive UI/UX following Gr8Books Neo design standards and color tokens.
- Overview list page with summary statistics, multi-factor filtering (Search, Category, OCR Status, Active/Inactive), and sortable/paginated table.
- Complete Add, Edit, and View configuration screens with live field-level rule configuration and confidence threshold sliders.
- Initial seed mock configurations focused on external documents: Accounts Payable Voucher, Goods Receipt, Petty Cash Voucher, Request for Payment, and Sales Invoice.
- Company-scoped state persistence in browser `localStorage` keyed by `activeCompanyId`.
- Integration into Gr8Books Neo navigation catalog and company sidebar.
- Comprehensive Zod form validation with duplicate module detection.
- Confirmation dialogs via shared `AppDialog` for activation and deactivation.

### What Phase 1 Excludes:
- No AWS Textract SDK or direct cloud integration.
- No backend NestJS endpoints or Prisma database migrations.
- No S3 bucket file storage or asynchronous ingestion queues.
- No live PDF or image scanning execution.
- No modifications to existing transaction entry pages (APV, SI, GR, etc.) in this phase.

---

## 3. Navigation & Discovery

The module is registered under the `System Administration` navigation tree using existing Neo routing conventions:

| Route Path | Description | Page Component |
| :--- | :--- | :--- |
| `/system-administration/ocr-maintenance` | Overview list page with statistics and table | `OcrMaintenanceListPage` |
| `/system-administration/ocr-maintenance/add` | Add new OCR document configuration | `OcrMaintenanceFormPage (mode="add")` |
| `/system-administration/ocr-maintenance/edit/[recordId]` | Edit existing OCR document configuration | `OcrMaintenanceFormPage (mode="edit")` |
| `/system-administration/ocr-maintenance/view/[recordId]` | Read-only inspection of active OCR policies | `OcrMaintenanceFormPage (mode="view")` |

### Frontend Discovery Mechanisms (Phase 1 Prototype):
1. **Search Modules / Command Palette (`Search anything... / CTRL + K`)**:
   - Injected into `availableSearchItems` in `useMainLayout.ts`.
   - Directly searchable by typing `"ocr"`, `"OCR"`, `"maintenance"`, or `"scan"`.
   - Results show: `OCR Maintenance` with trail `System Administration / OCR Maintenance` and navigates directly to `/system-administration/ocr-maintenance`.
2. **Left Sidebar Navigation (`Sidebar.tsx`)**:
   - Injected via `UserModuleNavigationAdapter.ts` under the `System Administration` section (matching any plan-prefixed system admin section such as `accounting_and_inventory-system-administration`).
3. **Access Permissions**:
   - Configured in `SidebarUtils.ts` with `accessKey: "settings"`, allowing company administrators and privileged users direct access during prototype testing.

---

## 4. File Structure

### Created Files:
```txt
app/
├── (modules)/system-administration/ocr-maintenance/
│   ├── page.tsx                                                      # Overview list route
│   ├── add/page.tsx                                                  # Add configuration route
│   ├── edit/[recordId]/page.tsx                                      # Edit configuration route
│   └── view/[recordId]/page.tsx                                      # View configuration route

app/src/
├── types/modules/system-administration/ocr-maintenance/
│   └── OcrMaintenanceTypes.ts                                        # TypeScript type definitions
├── constants/modules/system-administration/ocr-maintenance/
│   └── OcrMaintenanceConstants.ts                                    # Hrefs, options, table columns, supported modules
├── data/modules/system-administration/ocr-maintenance/
│   ├── OcrMaintenanceData.ts                                         # Form defaults, statistics, company storage helpers
│   └── OcrMaintenanceMockData.ts                                     # Seed mock data partitioned by companyId
├── validations/modules/system-administration/ocr-maintenance/
│   └── OcrMaintenanceValidation.ts                                  # Zod schema and duplicate-check validation
├── hooks/modules/system-administration/ocr-maintenance/
│   ├── useOcrMaintenance.ts                                          # Company-scoped state hook
│   ├── useOcrMaintenanceListPage.ts                                  # List page table, search, and filter state
│   └── useOcrMaintenanceFormPage.ts                                  # Form lifecycle, dirty checking, and submission
└── ui/modules/system-administration/ocr-maintenance/
    ├── OcrMaintenanceHeader.tsx                                     # Header with Add and Reset Defaults actions
    ├── OcrMaintenanceStatisticCards.tsx                              # Summary metrics (Total, Enabled, Review, Active)
    ├── OcrMaintenanceTableFilters.tsx                               # Shared ModuleTableToolbar with search & filter popovers
    ├── OcrMaintenanceRecordActions.tsx                              # 3-dot action dropdown using shared ModuleActionMenu
    ├── OcrMaintenanceTableRow.tsx                                  # Maximized text row with ModuleStatusBadge & CategoryBadge
    ├── OcrMaintenanceTable.tsx                                      # ModuleTable wrapper with balanced, spacious columns
    ├── OcrMaintenanceListPage.tsx                                   # Main list page container
    ├── OcrMaintenanceGeneralForm.tsx                                # Card 1: Module & document policy settings
    ├── OcrMaintenanceFieldRuleRow.tsx                               # Sub-table row for field-level extraction rule
    ├── OcrMaintenanceFieldRulesTable.tsx                            # Card 2: Field extraction matrix sub-table
    ├── OcrMaintenanceFormPage.tsx                                   # Master Add/Edit/View container
    └── OcrMaintenanceNotFound.tsx                                   # Missing record fallback view
```

### Modified Files:
```txt
app/src/shared/data/modules/ModuleCatalogData.ts                       # Added OCRM to MODULE_ROUTE_MAP, catalog, helper text
app/src/platform/app-shell/data/main-layout/sidebar/UserModuleNavigationAdapter.ts # Ensured OCR Maintenance appears in System Admin sidebar
app/src/platform/app-shell/data/main-layout/sidebar/SidebarUtils.ts                # Allowed settings accessKey for admin prototype access
app/src/platform/app-shell/hooks/useMainLayout.ts                     # Injected OCR Maintenance into availableSearchItems for topbar search
```

---

## 5. UI Components

1. **`OcrMaintenanceListPage`**:
   - Header with System Administration eyebrow and company breadcrumb context.
   - Four statistic cards summarizing Total Configurations, OCR Enabled, Review Required, and Active Configurations.
   - Filter toolbar supporting real-time text query, category selection, OCR status filter, and status filter with one-click clear.
   - Responsive `ModuleTable` with status confirmation dialog (`AppDialog`).
2. **`OcrMaintenanceFormPage`**:
   - Dynamic header reflecting current mode (`Add`, `Edit`, or `View`).
   - Breadcrumb link back to `/system-administration/ocr-maintenance`.
   - General Configuration card for module selection, document type, OCR enabled/disabled radio, review policy dropdown, confidence slider, line items checkbox, and status select.
   - Field-Level Extraction Rules card with quick "Enable All" / "Disable All" buttons and a granular matrix of configurable fields.

---

## 6. Mock Data

Initial configurations focus on documents entering Gr8Books Neo from external parties:

1. **Accounts Payable Voucher (`APV`)**:
   - Document: *Supplier Invoice / Billing Statement*
   - Category: *Accounts Payable*
   - OCR Status: *Enabled* | Review: *Always Require Review* | Threshold: *85%* | Line Items: *Yes*
   - 10 Configured Fields: Supplier Name, TIN, Supplier Invoice Number, Invoice Date, Subtotal, VAT, Discount, Total Amount, Line Items, Remarks.
2. **Goods Receipt (`GR`)**:
   - Document: *Delivery Receipt / Packing Slip*
   - Category: *Inventory*
   - OCR Status: *Enabled* | Review: *Always Require Review* | Threshold: *80%* | Line Items: *Yes*
   - 6 Configured Fields: Supplier / Vendor Name, Delivery Receipt (DR) Number, Delivery Date, PO Reference, Item Details & Quantities, Received By.
3. **Petty Cash Voucher (`PCV`)**:
   - Document: *Receipt / Cash Register Slip*
   - Category: *Cash Management*
   - OCR Status: *Enabled* | Review: *Review Low-Confidence Fields* | Threshold: *80%* | Line Items: *No*
   - 6 Configured Fields: Merchant Name, Merchant TIN, Receipt Number, Receipt Date, Total Amount Paid, Expense Description.
4. **Request for Payment (`RFP`)**:
   - Document: *Billing Statement / Supplier Invoice*
   - Category: *Cash Management*
   - OCR Status: *Enabled* | Review: *Standard Review* | Threshold: *85%* | Line Items: *No*
   - 7 Configured Fields: Payee Name, Payee TIN, Billing Statement / Invoice Ref, Statement Date, Due Date, Total Amount Due, Particulars.
5. **Sales Invoice (`SI`)**:
   - Document: *Signed Customer Invoice / Order*
   - Category: *Sales*
   - OCR Status: *Disabled* | Status: *Inactive* (demonstrates inactive filtering).

---

## 7. Company Scoping

- OCR configuration is strictly **company-scoped** via `activeCompanyId` from `useAppStore`.
- Switching branches in the topbar (`activeBranchId`) **does not** change or fork the configuration.
- Any change saved by a user while in a branch applies across the entire company (including Head Office and other branches).
- Local storage partitions data per company: `gr8books_neo_ocr_config_company_<companyId>`.
- Company 1 and Company 2 have distinct initial configurations demonstrating complete multi-company isolation.

---

## 8. OCR Configuration Model

```typescript
export type OcrDocumentCategory =
  | "Accounts Payable"
  | "Inventory"
  | "Cash Management"
  | "Purchasing"
  | "Sales";

export type OcrReviewPolicy =
  | "Always Require Review"
  | "Review Low-Confidence Fields"
  | "Standard Review";

export type OcrFieldDataType =
  | "text"
  | "currency"
  | "date"
  | "tin"
  | "number"
  | "table";

export type OcrFieldRule = {
  id: string;
  fieldKey: string;
  label: string;
  dataType: OcrFieldDataType;
  extractionEnabled: boolean;
  required: boolean;
  confidenceThreshold: number; // 50 to 100
  autoFill: boolean;
  alwaysReview?: boolean;
};

export type OcrModuleConfigRecord = {
  id: string;
  companyId: number;
  moduleCode: string;
  moduleName: string;
  documentType: string;
  category: OcrDocumentCategory;
  ocrEnabled: boolean;
  reviewPolicy: OcrReviewPolicy;
  defaultConfidenceThreshold: number;
  extractLineItems: boolean;
  status: "Active" | "Inactive";
  fieldRules: OcrFieldRule[];
  createdAt: string;
  updatedAt: string;
  updatedBy: string;
};
```

---

## 9. Field-Level Configuration

For each supported document field, users can configure:
- **Extraction Enabled**: Whether OCR will attempt to scan and extract this field.
- **Required**: Whether transaction entry can proceed if this field is missing or unreadable.
- **Confidence Threshold**: Slider controlling the minimum confidence percentage (50% to 100%) for this specific field.
- **Auto-fill**: Whether high-confidence extractions will pre-fill the corresponding transaction form input.

Technical details such as RegEx and backend normalization are kept internal to the data model and not exposed in the Phase 1 UI.

---

## 10. Review Policy

Three clear, understandable policies are supported:
1. **`Always Require Review`**: A human user must always inspect and confirm extracted data before the transaction can proceed.
2. **`Review Low-Confidence Fields`**: Documents where all extracted fields meet their target confidence are pre-filled directly; only fields falling below their threshold trigger a review badge.
3. **`Standard Review`**: Standard workflow validation applies.

> [!IMPORTANT]
> **No Auto-Post Rule**: OCR confidence controls extraction and pre-fill behavior only. OCR never automatically posts, approves, or finalizes accounting transactions. Eventual transaction workflows remain responsible for approval and posting.

---

## 11. Validation

Implemented with Zod in `OcrMaintenanceValidation.ts`:
- Target Module is required.
- Document Type label is required (trimmed non-empty string).
- Category is validated against supported categories.
- Default confidence threshold must be between 50% and 100%.
- When OCR is enabled, at least one field must have `extractionEnabled: true`.
- Each field rule threshold must be between 50% and 100%.
- Duplicate module check: Prevents creating more than one configuration for the same module in the same company.

---

## 12. Shared Components Reused & UI/UX Standards

The OCR Maintenance table and toolbar strictly adhere to Gr8Books Neo shared UI/UX patterns, directly matching the **Responsibility Center** module (`app/src/products/accounting/ui/financial-maintenance/responsibility-center/`):

- **3-Dot Action Dropdown (`ModuleActionMenu`)**:
  - Replaced small inline action icon buttons with the standard `ModuleActionMenu` (`app/src/shared/ui/modules/action-controls/ModuleActionMenu.tsx`).
  - Dropdown options include `View`, `Edit`, and `Deactivate / Activate` with proper iconography, status styling, and permission handling.
- **Shared Table Status Badge (`ModuleStatusBadge`)**:
  - Directly reuses `app/src/shared/ui/modules/feedback/ModuleStatusBadge.tsx` for record status (`Active` / `Inactive`), ensuring exact color and badge geometry parity across Neo.
- **Shared Table Toolbar Controls (`ModuleTableToolbar`)**:
  - Arranged in **one single row** on desktop and tablet screens matching Responsibility Center:
    - Flexible Search input (`ModuleTableSearch`) expanding to fill all available width.
    - Compact popover dropdowns for `Category` (`13rem`), `OCR` (`10rem`), and `Status` (`9rem`).
    - Standard table utility controls grouped on the right: `ModuleTableColumnVisibilityButton` (column picker) and `ModuleTableResetButton` (filter reset with active filter accent highlight).
- **Maximized Typography & Zero Truncation**:
  - Maximized cell text size from small `text-xs`/`text-[11px]` to standard `text-sm text-darknavy` with clear font hierarchy.
  - Column headers configured with spacious widths and table set to `min-w-[110rem] table-fixed`, completely eliminating header ellipsis truncation (such as `OCR...`, `Default Co...`, `Config...`).
  - Balanced column spacing between "Module & Document" (`w-[22rem]`) and "Category" (`w-[12rem]`), eliminating unbalanced whitespace gaps.
  - Simplified **OCR Status** (`Enabled` / `Disabled`) and **Review Policy** (`Always Require Review`, `Review Low-Confidence Fields`, `Standard Review`) badges to clean text-only pills without leading icons.
- **Shared Form Components (`FormField` & `AppSwitch`)**:
  - Replaced cramped custom form inputs and labels with shared `FormField` (`app/src/shared/ui/field-management/ModuleFormField.tsx`):
    - Full-sized labels (`text-sm font-semibold text-darknavy`) with `ModuleFieldRequiredMark`.
    - Standard input target height (`h-11` with `text-sm text-darknavy` and focus rings).
    - Clear helper text (`text-xs text-darknavy/55`) and error messaging (`text-xs text-coralpink`).
  - Integrated `AppSwitch` (`app/src/shared/ui/form-controls/AppSwitch.tsx`) for interactive multi-state toggles (OCR Scanning Status, Line Items Extraction, and Configuration Status).
- **Maximized Form Table & Row Typography**:
  - Field-level extraction matrix upgraded to spacious rows (`px-6 py-4`) with `text-sm font-semibold` field names, visible data type pills, `h-5 w-5` checkboxes, and `w-32` confidence sliders with bold font-mono percentage indicators.
  - Action buttons on form headers and tables upgraded from cramped `text-xs` to standard `text-sm font-semibold` with matching iconography.
- **Header & Metrics**:
  - `ModuleHeader` (`app/src/shared/ui/modules/screen-elements/ModuleHeader.tsx`)
  - `ModuleStatisticCards` (`app/src/shared/ui/modules/screen-elements/ModuleStatisticCards.tsx`)
- **Dialogs & Design Tokens**:
  - `AppDialog` (`app/src/shared/ui/dialogs/AppDialog.tsx`)
  - Standard Neo Tailwind color tokens (`darknavy`, `skyblue`, `coralpink`, `emerald`, `amber`, `slate`)

---

## 13. Testing / Verification

### Automated Checks:
1. **TypeScript (`npx tsc --noEmit`)**: Passed with 0 errors.
2. **ESLint (`npx eslint <ocr-files>`)**: Passed with 0 errors and 0 warnings.
3. **Production Build (`npx next build --webpack`)**:
   - Exit code: 0
   - Generated routes:
     - `/system-administration/ocr-maintenance`
     - `/system-administration/ocr-maintenance/add`
     - `/system-administration/ocr-maintenance/edit/[recordId]`
     - `/system-administration/ocr-maintenance/view/[recordId]`

---

## 14. Known Limitations (Phase 1)

- Mock persistence uses `localStorage` partitioned by company ID; it does not yet sync to a remote database.
- Document preview does not render actual uploaded images or bounding boxes yet.
- AWS Textract integration is intentionally omitted until Phase 3.

---

## 15. Deferred Work

1. **Backend Database Schema**: Prisma entity `OcrModuleConfiguration` and `OcrFieldRule` with foreign key `company_id`.
2. **REST Endpoints**: NestJS CRUD controller under `/api/v1/system-administration/ocr-maintenance`.
3. **AWS Infrastructure**: S3 bucket for incoming scanned documents and AWS Textract API credentials.
4. **Async OCR Queue**: Background worker for async PDF multi-page extraction.
5. **Document Ingestion Workstation**: Scan/Upload modal and side-by-side verification screen.
6. **Transaction Integration**: "Scan Attachment via OCR" button on APV, SI, and GR transaction forms.

---

## 16. Recommended Phase 2

**Phase 2: OCR Scan & Review UI (Frontend Prototype with Mock Extraction Data)**
- Create a mock document upload modal in transaction modules (e.g., Accounts Payable Voucher).
- Render a side-by-side interactive review screen:
  - Left pane: Sample document image (mock invoice / delivery receipt).
  - Right pane: Extracted fields with confidence score tags (green = passed, amber = review required) mapped against the active company's OCR Maintenance thresholds.
  - "Apply to Form" action that populates transaction header inputs and line-item tables based on the configured rules.

---

## 17. UI Alignment & Parity Updates (Responsibility Center Standard)

1. **Table Header Live Sync Indicator**:
   - `ModuleTable` now receives `isSyncing={isRefreshing}` and `lastSyncedAt={lastSyncedAt}`.
   - The table title bar renders `Live Updated <time>` and animates the sync icon whenever refreshed.

2. **Table Sorting Bug Resolution**:
   - Configured `enableMultiSort: false` in `useReactTable` to ensure clicking any column header clears other sort indicators and sorts solely by the selected column.
   - Assigned explicit `sortingFn` per column:
     - `alphanumeric`: `moduleName`, `category`, `reviewPolicy`, `status`
     - `basic`: `defaultConfidenceThreshold`, `configuredFields`
     - Boolean function: `ocrEnabled`
     - `datetime`: `updatedAt`

3. **Toolbar Layout & Refresh Button**:
   - Formatted toolbar with standard responsive grid: `Search`, `Category`, `OCR Status`, `Status`, `Column Visibility`, and `Refresh`.
   - `ModuleTableResetButton` is rendered as the dedicated square Refresh icon button with spinning animation during `isRefreshing`.
   - Added conditional `Reset Filters` button that appears dynamically only when active search/filters are applied.
   - Removed obsolete `Reset Defaults` button from the page header to match standard Neo module headers.

