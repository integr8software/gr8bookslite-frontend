# OCR Maintenance Module Planning & Architecture Guide

Last updated: 2026-09-11  
Target Environment: Gr8Books Neo Frontend (`gr8bookslite-frontend`)  
Status: **Planning & Design Document (No code changes implemented)**

---

## 1. Executive Summary

This document establishes the architecture, folder structure, UI/UX specifications, and data model for the new **OCR Maintenance** module in Gr8Books Neo.

The module serves as a centralized administrative console where a company configures how Optical Character Recognition (OCR) functions across supported transactional document types (e.g., Supplier Invoices, Sales Invoices, Goods Receipts, Official Receipts, Delivery Receipts, and Vouchers).

### Scope of Phase 1
- **Strictly Frontend UI/UX with Mock Data**: Fully interactive overview, filtering, and add/edit configuration screens.
- **Company-Aware, Branch-Neutral**: Configuration is scoped to the **whole company**, meaning all branches share the exact same configuration. Switching branches has zero divergence on OCR settings.
- **Zero External & Backend Dependencies**: No AWS Textract integration, no NestJS backend endpoints, no Prisma/PostgreSQL migrations, and no modifications to existing transaction modules in Phase 1.

---

## 2. Core Architectural Principles

### 2.1 Company-Wide, Not Branch-Specific
> [!IMPORTANT]
> **Whole Company Configuration Rule**:
> - OCR Maintenance configuration applies across the **entire company**, regardless of branch.
> - If an administrator or user modifies OCR settings while switched to "Cebu Branch", the changes immediately take effect across "Head Office", "Davao Branch", and all other branches of that company.
> - When a user switches between branches in the topbar (`activeBranchId`), the OCR settings remain identical.
> - Configuration state is strictly partitioned by `activeCompanyId`, ensuring absolute isolation between different companies in multi-tenant environments.

### 2.2 System Administration Placement
- **Parent Module**: `System Administration` (`/system-administration`)
- **Canonical Route**: `/system-administration/ocr-maintenance`
- **Rationale**:
  - In Gr8Books Neo, `System Administration` is the dedicated domain for cross-cutting, company-wide transactional policies and engine configurations (e.g., *Transaction Number Setup*, *Field Management*, *Form Signatory*, and *Customized Reports*).
  - OCR is an enterprise-wide processing engine that spans Sales, Purchasing, Inventory, Accounts Payable, and Cash Management. Grouping it under System Administration maintains consistent role-based access control (`settings` / `maintenance.settings`) and preserves clean domain boundaries.

---

## 3. Route & Frontend File Structure

Following the Gr8Books Neo modular monolith structure defined in `FRONTEND_MAP.md` and `AGENTS.md`:

```txt
app/
├── (modules)/
│   └── system-administration/
│       └── ocr-maintenance/
│           ├── page.tsx                           # Overview list route (thin page)
│           ├── add/
│           │   └── page.tsx                       # Add configuration route (thin page)
│           ├── edit/
│           │   └── [recordId]/
│           │       └── page.tsx                   # Edit configuration route (thin page)
│           └── view/
│               └── [recordId]/
│                   └── page.tsx                   # View configuration route (thin page)

app/src/
├── types/modules/system-administration/ocr-maintenance/
│   └── OcrMaintenanceTypes.ts                     # TypeScript interfaces and type definitions
├── constants/modules/system-administration/ocr-maintenance/
│   └── OcrMaintenanceConstants.ts                 # Hrefs, table column keys, select options, pagination storage keys
├── data/modules/system-administration/ocr-maintenance/
│   ├── OcrMaintenanceData.ts                      # Initial form values, mappers, pure formatters
│   └── OcrMaintenanceMockData.ts                  # Seed mock configurations partitioned by companyId
├── validations/modules/system-administration/ocr-maintenance/
│   └── OcrMaintenanceValidation.ts               # Zod validation schemas for forms and field rules
├── hooks/modules/system-administration/ocr-maintenance/
│   ├── useOcrMaintenance.ts                       # Company-scoped store / local persistence state
│   ├── useOcrMaintenanceListPage.ts               # List page filtering, search, pagination, status dialogs
│   └── useOcrMaintenanceFormPage.ts               # Add/Edit form state, dirty checking, validation
└── ui/modules/system-administration/ocr-maintenance/
    ├── OcrMaintenanceListPage.tsx                # Main overview container page
    ├── OcrMaintenanceHeader.tsx                  # ModuleHeader with title and actions (+ New Setup, Reset)
    ├── OcrMaintenanceStatisticCards.tsx           # Summary cards (Total, Enabled, Active, Review Required)
    ├── OcrMaintenanceTable.tsx                   # ModuleTable wrapper with responsive column definitions
    ├── OcrMaintenanceTableFilters.tsx            # Filter bar (Search, Module, Status, OCR State)
    ├── OcrMaintenanceTableRow.tsx               # Table row cells, confidence bars, and status badges
    ├── OcrMaintenanceRecordActions.tsx           # Edit, View, and Activate/Deactivate action controls
    ├── OcrMaintenanceFormPage.tsx                # Master Add/Edit/View container page
    ├── OcrMaintenanceGeneralForm.tsx             # Card 1: Module, Document Type, OCR Engine, Review Policy
    ├── OcrMaintenanceFieldRulesTable.tsx         # Card 2: Field matrix (Confidence, Auto-fill, Mandatory)
    ├── OcrMaintenanceFieldRuleRow.tsx            # Sub-table row for field-level configuration
    └── OcrMaintenanceNotFound.tsx                # 404 / Missing record fallback
```

---

## 4. UI/UX Specifications

### 4.1 Overview List Page (`OcrMaintenanceListPage`)
1. **Module Header (`ModuleHeader`)**:
   - Title: `OCR Maintenance`
   - Eyebrow: `System administration`
   - Description: `Configure company-wide OCR scanning behavior, confidence thresholds, and field extraction rules.`
   - Primary Action: `+ Add Configuration` (navigates to `/system-administration/ocr-maintenance/add`).
2. **Statistic Cards (`ModuleStatisticCards`)**:
   - `Total Configured Modules`: Count of configured document types.
   - `OCR Enabled`: Count of modules actively utilizing OCR extractions.
   - `Mandatory Review`: Count of modules where human verification is strictly required.
   - `Active Policies`: Count of active configurations.
3. **Toolbar & Filters (`OcrMaintenanceTableFilters`)**:
   - Search input (matches Module Name, Document Type, or Module Code).
   - Category Filter dropdown (`All Categories`, `Accounts Payable`, `Purchasing`, `Sales`, `Inventory`, `Cash Management`).
   - OCR Engine Filter (`All`, `OCR Enabled`, `OCR Disabled`).
   - Status Filter (`All`, `Active`, `Inactive`).
4. **Table Shell (`ModuleTable`)**:
   - Clean column definitions:
     1. **Module & Document**: Module Name (e.g., `Accounts Payable Voucher`) with code badge (`APV`) and document label (`Supplier Invoice`).
     2. **Category**: Pill badge (e.g., `Accounts Payable`).
     3. **OCR Engine**: Toggle badge indicating `Enabled` (Green) or `Disabled` (Slate).
     4. **Review Policy**: Badge indicating `Mandatory Review` (Amber) or `Confidence-Based` (Blue).
     5. **Default Threshold**: Visual mini progress bar with percentage (e.g., `85%`).
     6. **Configured Fields**: Count badge (e.g., `12 / 12 fields`).
     7. **Status**: `Active` / `Inactive` badge.
     8. **Last Updated**: Date/time with user label.
     9. **Actions**: `View`, `Edit`, `Activate / Deactivate` toggle with confirmation modal.

### 4.2 Add / Edit Configuration Screen (`OcrMaintenanceFormPage`)
Divided into two structured cards:

#### Card 1: General Policy Settings
- **Target Module**: Dropdown of supported Gr8Books Neo modules (`APV`, `SI`, `SVI`, `BI`, `GR`, `OR`, `DR`, `PCV`, `PO`).
- **Document Type Name**: Descriptive label (e.g., `Supplier Invoice`, `Sales Invoice`, `Goods Receipt`).
- **OCR State**: Toggle switch (`Enabled` / `Disabled`).
- **Human Review Requirement**:
  - `Always Mandatory`: A human operator must inspect and confirm extracted data before the transaction can be saved.
  - `Confidence-Based`: Only documents with one or more fields falling below their target threshold will trigger review.
  - `Optional / Auto-Approve`: Extracted fields meeting thresholds automatically populate without blocking submission.
- **Default Confidence Threshold**: Interactive slider + numeric input (range `50%` to `100%`, default `80%`).
- **Line Item / Grid Extraction**: Toggle switch (`Extract Line Items / Table Data`).
- **Status**: Toggle switch (`Active` / `Inactive`).

#### Card 2: Field-Level Extraction Matrix
An editable table configuring granular field extraction behavior:
- **Field Label & Key**: Read-only identifier (e.g., `Supplier Name` [`supplierName`], `TIN` [`tin`], `Invoice Number` [`invoiceNumber`], `Total Amount` [`totalAmount`]).
- **Extraction Enabled**: Toggle switch to enable/disable scanning for this particular field.
- **Mandatory Field**: Toggle switch (whether transaction entry can proceed if this field is unreadable).
- **Target Confidence Threshold**: Slider / number input (`0%` to `100%`) allowing field-specific overrides (e.g., 90% for TIN and Total Amount, 75% for Remarks).
- **Auto-Fill Input**: Checkbox (automatically pre-populate the transaction form input if confidence is met).
- **Sanitization / Pattern**: Text, Currency, Date, or RegEx format.

### 4.3 Confirmation Dialogs
- Uses shared `AppDialog` for deactivating or activating configurations with descriptive impact notes.

---

## 5. Data Model & TypeScript Definitions

```typescript
export type OcrDocumentCategory =
  | "Purchasing"
  | "Accounts Payable"
  | "Sales"
  | "Inventory"
  | "Cash Management";

export type OcrHumanReviewPolicy =
  | "Always"
  | "BelowThreshold"
  | "Optional";

export type OcrFieldDataType =
  | "text"
  | "currency"
  | "date"
  | "tin"
  | "number"
  | "table";

export type OcrFieldRule = {
  id: string;
  fieldKey: string;             // e.g., "supplierName", "tin", "invoiceNumber"
  label: string;                // e.g., "Supplier Name", "TIN", "Invoice Number"
  dataType: OcrFieldDataType;
  enabled: boolean;             // Whether OCR attempts extraction for this field
  required: boolean;            // Whether the transaction requires this field to be present
  confidenceThreshold: number;  // 50 to 100
  autoFill: boolean;            // Automatically fill the transaction input
  reviewRequired: boolean;      // Require human verification for this field
  notes?: string;
};

export type OcrModuleConfigRecord = {
  id: string;
  companyId: number;            // Scoped strictly to company (applies to all branches)
  moduleCode: string;           // e.g., "APV", "SI", "GR", "OR"
  moduleName: string;           // e.g., "Accounts Payable Voucher"
  documentType: string;         // e.g., "Supplier Invoice"
  category: OcrDocumentCategory;
  ocrEnabled: boolean;
  humanReviewPolicy: OcrHumanReviewPolicy;
  defaultConfidenceThreshold: number; // e.g., 85
  extractLineItems: boolean;
  status: "Active" | "Inactive";
  fieldRules: OcrFieldRule[];
  createdAt: string;
  updatedAt: string;
  updatedBy: string;
};
```

---

## 6. Seed Mock Configurations (Phase 1)

The initial dataset in `OcrMaintenanceMockData.ts` will provide default configuration setups for the primary document-based modules:

1. **Accounts Payable Voucher (`APV`)**
   - Document: `Supplier Invoice / Billing Statement`
   - Category: `Accounts Payable`
   - OCR: `Enabled`
   - Review Policy: `Always`
   - Default Threshold: `85%`
   - Key Fields: Supplier Name (90%), TIN (95%), Invoice No (90%), Invoice Date (85%), Subtotal (85%), VAT (85%), Total Amount (95%), Line Items (80%).
2. **Sales Invoice (`SI`)**
   - Document: `Sales Invoice`
   - Category: `Sales`
   - OCR: `Enabled`
   - Review Policy: `BelowThreshold`
   - Default Threshold: `80%`
   - Key Fields: Customer Name (85%), TIN (90%), Invoice No (85%), Invoice Date (85%), Line Items (80%), Total Amount (90%).
3. **Goods Receipt (`GR`)**
   - Document: `Goods Receipt / Delivery Receipt`
   - Category: `Inventory`
   - OCR: `Enabled`
   - Review Policy: `Always`
   - Default Threshold: `80%`
   - Key Fields: Supplier Name (85%), DR Number (90%), Delivery Date (80%), Item Code / Description (80%), Quantity Received (90%), Unit Price (80%).
4. **Official Receipt (`OR`)**
   - Document: `Official Receipt / Collection Receipt`
   - Category: `Cash Management`
   - OCR: `Enabled`
   - Review Policy: `BelowThreshold`
   - Default Threshold: `85%`
   - Key Fields: Payor Name (85%), TIN (90%), OR Number (90%), Receipt Date (85%), Amount Paid (95%), Payment Mode (80%).
5. **Service Invoice (`SVI`)**
   - Document: `Service Invoice`
   - Category: `Sales`
   - OCR: `Enabled`
   - Review Policy: `BelowThreshold`
   - Default Threshold: `80%`
   - Key Fields: Customer Name (85%), Invoice No (85%), Service Description (80%), Total Amount (90%).
6. **Billing Invoice (`BI`)**
   - Document: `Billing Invoice`
   - Category: `Sales`
   - OCR: `Enabled`
   - Review Policy: `BelowThreshold`
   - Default Threshold: `80%`
   - Key Fields: Client Name (85%), Billing Period (80%), Due Date (85%), Total Due (95%).
7. **Petty Cash Voucher (`PCV`)**
   - Document: `Cash Register Slips / Fuel Receipts`
   - Category: `Cash Management`
   - OCR: `Disabled` (Configured as draft)
   - Review Policy: `Always`
   - Default Threshold: `75%`

---

## 7. Supported Transaction Candidates for Future OCR Ingestion

When OCR extraction is connected to document workflows (Phase 3 & 4), the following transaction screens will consume these configuration policies:

| Domain | Transaction Module | Route | Typical Scanned Document |
| :--- | :--- | :--- | :--- |
| **Accounts Payable** | Accounts Payable Voucher | `/accounts-payable/accounts-payable-voucher` | Supplier Invoices, Utility Bills, Vendor Statements |
| **Purchasing** | Purchase Order | `/purchasing/purchase-order` | Vendor Price Quotations, Proforma Invoices |
| **Purchasing** | Canvass Form | `/purchasing/canvass-form` | Supplier Quotation Sheets |
| **Inventory** | Goods Receipt / Receiving Report | `/inventory/goods-receipt` | Vendor Delivery Receipts, Packing Slips |
| **Inventory** | Delivery Receipt | `/inventory/delivery-receipt` | Signed Customer Delivery Receipts |
| **Cash Disbursement** | Disbursement Voucher | `/cash-disbursements/disbursement-voucher` | Official Receipts, Invoices, Proof of Payment |
| **Cash Disbursement** | Petty Cash Voucher | `/cash-disbursements/petty-cash-voucher` | Cash Register Slips, Fuel Slips, Parking Slips |
| **Cash Disbursement** | Request For Payment | `/cash-disbursements/request-for-payment` | Billing Statements, Payment Requests |
| **Sales** | Sales Invoice | `/sales/sales-invoice` | Customer Purchase Orders, Signed Sales Invoices |
| **Sales** | Service Invoice / Billing Invoice | `/sales/service-invoice` | Work Orders, Signed Accomplishment Reports |
| **Cash Receipt** | Official Receipt | `/cash-receipts/official-receipt` | Bank Deposit Slips, Customer Cheques |

---

## 8. Multi-Phase Roadmap

```mermaid
graph TD
  P1["Phase 1: Frontend UI/UX & Mock Data<br/>(Current Scope - Whole Company Aware)"] --> P2["Phase 2: Backend Entities & REST APIs<br/>(Company-scoped Prisma/NestJS Schema)"]
  P2 --> P3["Phase 3: AWS Textract Integration<br/>(Async S3 + Textract Processing Pipeline)"]
  P3 --> P4["Phase 4: Transaction Attachment Consumption<br/>(Scan Document button in APV, SI, GR, etc.)"]
```

- **Phase 1 (Current)**:
  - Deliver all UI components, TanStack tables, and forms.
  - Implement company-scoped state persistence in memory / browser local storage.
  - Verification of responsive layout, status dialogs, and field-level threshold controls.
- **Phase 2 (Next)**:
  - Design database table `ocr_module_configurations` and `ocr_field_rules` with foreign key `company_id`.
  - Expose CRUD REST APIs under `/api/v1/system-administration/ocr-maintenance`.
- **Phase 3**:
  - AWS Textract integration (Queries, Forms, and Tables API).
  - Confidence parsing and sanitization pipeline.
- **Phase 4**:
  - Add "Extract via OCR" action to transaction attachment uploaders in APV, Sales Invoice, Goods Receipt, etc.
  - Auto-fill transaction line items and header inputs based on configured confidence thresholds.
