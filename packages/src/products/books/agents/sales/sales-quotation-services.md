# Service Quotation Module Guide

Use this guide when implementing **Service Quotation**. It is a separate Sales transaction module that follows the existing Sales Quotation workflow and presentation, but quotes maintained services rather than inventory items.

Read before implementation:

- `gr8bookslite-frontend/AGENTS.md`
- `gr8bookslite-frontend/FRONTEND_MAP.md`
- `gr8bookslite-backend/docs/agents/ARCHITECTURE_MODULARITY_GUIDE.md`
- `gr8bookslite-backend/docs/agents/BACKEND_INTEGRATION_GUIDE.md`
- `packages/src/products/books/agents/sales/sales-quotation.md`
- `packages/src/products/books/agents/financial-setup/ServicesAgent.md`
- `app/books/sales/sales-quotation/`

## Purpose

Service Quotation prepares customer quotations for services. It must match the list, add, edit, view, print-preview, PDF, approval, tax, totals, and local draft behavior of Sales Quotation, with service lines in place of item lines.

This is not a rename or replacement of Sales Quotation. Keep the existing item-based quotation module intact because it continues to serve inventory-item sales.

## Canonical Module Identity

| Area | Value |
| --- | --- |
| Display label | `Service Quotation` |
| Feature slug | `sales-quotation-services` |
| Route | `/sales/sales-quotation-services` |
| Backend path | `/api/v1/sales/service-quotation` |
| Recommended module code | `SQS` |
| Sidebar key | `sales-sales-quotation-services` |
| Legacy local-storage key | `gr8books.salesQuotationServices` |

Use `SQS` only if it is not already reserved in the backend module catalog. If the platform uses a different stable code, use that code consistently in the frontend route map, permissions, backend catalog, transaction numbering, and form-signatory configuration.

## Routes

```text
app/books/sales/sales-quotation-services/
  page.tsx
  add/page.tsx
  edit/[recordId]/page.tsx
  view/[recordId]/page.tsx
```

Keep all route files thin. They should import the matching feature list or form page from `packages/src/products/books/ui/sales/sales-quotation-services/`.

## Reuse Boundaries

Use the existing Sales Quotation module as the closest implementation reference. Reuse shared module components and extract genuinely common quotation-only code only when both modules need it. Do not change the existing Sales Quotation types or silently add service behavior to its item-line model.

The new feature owns its own:

- constants, types, data mappers/local storage, hooks, validation, service/query keys, and UI components;
- quotation document-number sequence and print/PDF labels;
- service-line validation and service option loading.

Use Services as the source of selectable services. Normal selection must show active services only. The backend must resolve the service's revenue account; the quotation frontend must not recreate revenue-account logic or generated account titles.

Implemented behavior: the Service grid reuses `SalesQuotationEntrySection` with `itemSource="services"`. Options come from `useSalesQuotationServiceOptions` (active `SALES` records from `fetchServicesOptions`, adapted by `mapServiceToQuotationOption`). The line **Add Service** action opens `ServicesDrawer` (gated by the `SM` create permission) and fills the row with the saved service when it is an active Sale of Service. Item Master (`ItemMaintenanceDrawer`) remains the add action for the goods Sales Quotation. Saved lines store the service name in `itemName`; older lines that referenced Item Master services still display their stored code and name.

## Frontend File Layout

Mirror the Sales Quotation structure with service-specific names:

```text
packages/src/products/books/ui/sales/sales-quotation-services/
  SalesQuotationServicesListPage.tsx
  SalesQuotationServicesFormPage.tsx
  SalesQuotationServicesDetailsForm.tsx
  SalesQuotationServicesPartyFields.tsx
  SalesQuotationServicesEntries.tsx
  SalesQuotationServicesEntryColumns.tsx
  SalesQuotationServicesFormControls.tsx
  SalesQuotationServicesTableRow.tsx
  SalesQuotationServicesPreviewDrawer.tsx
  SalesQuotationServicesPrintPreview.tsx
  SalesQuotationServicesPdf.ts
  index.ts

packages/src/products/books/hooks/sales/sales-quotation-services/
  useSalesQuotationServices.ts
  useSalesQuotationServicesListPage.ts
  useSalesQuotationServicesFormPage.ts

packages/src/products/books/data/sales/sales-quotation-services/
  SalesQuotationServicesData.ts

packages/src/products/books/types/sales/sales-quotation-services/
  SalesQuotationServicesTypes.ts

packages/src/products/books/constants/sales/sales-quotation-services/
  SalesQuotationServicesConstants.ts

packages/src/products/books/validations/sales/sales-quotation-services/
  SalesQuotationServicesValidation.ts

packages/src/products/books/services/sales/sales-quotation-services/
  SalesQuotationServicesApi.ts
  SalesQuotationServicesQueryKeys.ts
  SalesQuotationServicesAuditLog.ts
```

Keep form state, row mutations, derived totals, routing, and submit behavior in hooks. Keep Zod schemas and validation helpers in `validations`. Use `ModuleDataEntry` for the editable service grid and shared module/table UI for the list page.

## Document Header and Workflow

Keep the existing Sales Quotation header fields and behavior, including customer/party details, quotation number, date, status, currency, exchange rate, project, remarks, department, company print header, prepared-by/approved-by signatories, preview, and PDF output.

Change every customer-facing and accessible label from `Sales Quotation` to `Service Quotation` where it identifies this document. The printable document title should be `SERVICE QUOTATION`.

Use the shared approval lifecycle statuses exposed by the backend:

```text
Draft | For Approval | Approved | Disapproved | Closed | Cancelled
```

## Service Lines

Rename the line collection from `items` to `services` throughout the new module: types, form values, validation paths, local storage, grid title, empty-row copy, print/PDF output, totals, and API DTOs.

Each line should use this frontend shape:

```ts
type SalesQuotationServiceLine = {
  id: string;
  serviceId: string;
  serviceName: string;
  description: string;
  quantity: number;
  unit: string;
  serviceRate: number;
  vatAmount: number;
  ewtAmount: number;
  discountAmount: number;
  vatable: "True" | "False";
  vatInclusive: "True" | "False";
  vatType: string;
  responsibilityCenter: string;
};
```

Service-line grid requirements:

- Set the grid title to `Services` and the empty row label to `sales quotation service line`.
- Replace Item Code, Barcode, Item Name, Item Category, and Item Price with Service, Description, Unit, and Service Rate.
- The Service field must be an accessible dropdown/search control backed by active Services records. Selecting a service fills `serviceId`, `serviceName`, and its maintained description when available.
- `serviceRate` is the quoted rate and is editable. Services currently owns service/account setup, not a default selling-price contract; do not invent or persist a master price until that contract exists.
- Retain quantity, unit, gross amount, VAT amount, CWT, discount, net amount, VATable, VAT Inc., VAT Type, and Responsibility Center. Quantity and unit support hours, sessions, trips, or other service measures.
- Preserve the existing row operations: add, insert, duplicate, move, remove, clear, export affordances, readonly mode, column visibility, and total footer.
- Do not expose inventory-only fields such as item code, barcode, item category, stock availability, item cost, or inventory UOM options.
- SVI step (2026-11-25): Approved goes to Service Invoice add; Disapproved shows a resubmit error; Draft and For Approval show `showApprovalRequiredToast` (moduleCode `SQS`) that opens Approval Management, same as Sales Quotation → Sales Order. A For Approval record is not re-saved. Backend already lists Draft SQS as pending (`findPendingServiceQuotations`).
- Implemented (2026-11-25): `SalesQuotationEntrySection` with `itemSource="services"` drops `itemCode`/`barcode`/`itemCategory` columns and relabels `itemName` → Service, `uom` → Unit, `itemPrice` → Service Rate; dropdown placeholder "Select service", header button "Add Service". Row field names (`itemName`, `itemPrice`) are unchanged. Goods Sales Quotation keeps item labels.

Amount calculations remain the Sales Quotation calculation pattern:

```text
gross = quantity × serviceRate
VAT   = gross × 12% when vatable
net   = gross + VAT − CWT − discount
```

If VAT-inclusive pricing receives distinct accounting requirements, implement that as a backend-approved rule and update the shared contract; do not create a conflicting frontend-only calculation.

## Validation

Define Zod validation in `SalesQuotationServicesValidation.ts`.

- Require the Sales Quotation header fields required by the existing module.
- Require at least one valid service line.
- Require a selected `serviceId`, service name, unit, positive quantity, and non-negative service rate for each completed line.
- Require non-negative VAT, CWT, and discount amounts.
- Validate VATable and VAT-inclusive values against the shared boolean options.
- Preserve existing image-size validation for the company logo and signatures.
- The backend remains authoritative for service availability, tenant ownership, document numbering, price policy, tax treatment, status transitions, permissions, and audit history.

## Persistence and Approval Workflow

Persist SQS records through the backend API. Existing browser records may be read as legacy data and are migrated to a backend record when saved. The backend owns transaction numbering, approval status, and audit history.

Before creating a Service Invoice, submit the SQS record to Approval Management using the `SQS` module scope. The SVI step is available only after the backend reports `Approved`. While the record is `For Approval`, open the matching Approval Management transaction and return to the intended SVI step after approval. A draft without a configured approval route and a disapproved quotation must remain blocked from SVI.

The SQS tracker leads to SVI using `sourceServiceQuotationId`; the SVI add page reloads the approved quotation and copies its customer, service lines, amounts, and quotation number into the invoice. The invoice stores the quotation number in `referenceNo`. Its tracker offers Collection Receipt, Official Receipt, Acknowledgement Receipt, or Provisional Receipt (`PVR` is the module code; `PR` is Purchase Request). Receipt links carry `source=service-invoice`, `sourceId`, and `sourceNo`. Collection Receipt Copy From accepts posted SVI records and subtracts posted CR allocations from its available amount. The other three receipt pages copy a posted SVI when opened through the workflow link. Their existing receipt modules still own approval, posting, and settlement rules.

SQS Project (2026-12-14): Project Name is a Project Maintenance dropdown with an **Add Project Name** action (shown with project create permission). Choosing or creating a project fills the read-only Project Code; clearing it clears both. Saved projects missing from the lookup still display.

SVI receipts (2026-12-14): a receipt (CR, OR, AR, PVR) copied from an SVI starts with the invoice's Responsibility Center when every service line uses the same one; otherwise it stays blank. The line's Collection Type is the invoice's saved receivable account (not matched by title), so the receipt credits the receivable instead of recording revenue again; it is locked on CR, OR, and AR. Copied CR, OR, and AR rows keep Responsibility Center editable, along with Total Received and Particulars.

Party autofill (2026-12-14): choosing a Party Name (or creating one in the drawer) fills Address, Contact Person, and Contact No. from Parties on both SQS and SVI. Changing or clearing the party replaces these fields; they stay editable. When an SQS is copied into an SVI, the quotation's values win and the party fills only the blank ones, which covers quotations saved before this change.

SVI Invoice Information (2026-12-14): SVI No. shows `transactionNo` (editable only on add with manual numbering), SQ No. is the read-only `referenceNo`, and Customer PO No. is saved as `customerPoNo`. SVI has no SO No. and no header Res Center; Res Center is per service line. Terms of Payment is sent by name. When a term is set, Due Date is read-only and equals SVI Date + terms; the backend recomputes it on save.

SVI accounting entries (2026-12-14): every generated row takes Party Code and Party Name from the invoice customer, as in Sales Invoice, and follows party changes. View mode keeps the saved journal.

Lines without a service (2026-12-14): an SQS line with a rate must have a service; the form and the backend both reject it, and empty rows are dropped on save. Copying an older SQS that has such a line keeps it in the SVI so the totals match, and SVI Save (not Save as Draft) requires the service.

Keep the legacy local-storage key only for backwards compatibility:

```text
gr8books.salesQuotationServices
```

Do not share browser storage with item-based Sales Quotation. Do not treat the browser copy as authoritative after server persistence is available.

## Backend Integration Contract

Create the backend feature in the existing Sales domain. Controllers stay thin; DTOs validate input; services own tenant checks, permissions, status transitions, document numbering, service lookup, tax/total rules, persistence, and audit behavior; mappers return stable response shapes.

Recommended endpoints:

```text
GET    /api/v1/sales/service-quotation
GET    /api/v1/sales/service-quotation/:id
POST   /api/v1/sales/service-quotation
PATCH  /api/v1/sales/service-quotation/:id
GET    /api/v1/sales/service-quotation/:id/approval-history
```

`service-options` must be tenant-scoped and return active Services records suitable for quotation selection. It should include the stable service ID, name, optional description, and backend-resolved revenue-account reference needed for future posting, without making the frontend rebuild accounting rules.

Frontend API calls belong in `SalesQuotationServicesApi.ts` and must use the shared `ApiClient`. Query keys must include active company, branch/unit when applicable, filters, pagination, sorting, and record ID. Invalidate the tenant-scoped list/detail queries after creates or updates.

## Navigation and Catalog Updates

When implementing the runtime module, add the new Sales navigation link immediately below Sales Quotation.

In `packages/src/products/books/data/navigation/ModuleCatalogData.ts`:

```ts
SQS: "/sales/sales-quotation-services",
```

Add helper text for both canonical and compatibility keys:

```ts
"sales-sales-quotation-services": "Prepare customer quotations for services.",
"sales-quotation-services": "Prepare customer quotations for services.",
```

Place the catalog item directly above Service Invoice:

```ts
moduleItem("sales-sales-quotation", "Sales Quotation", "SQ", "sales"),
moduleItem(
  "sales-sales-quotation-services",
  "Service Quotation",
  "SQS",
  "sales",
),
```

Also update the sidebar icon mapping, auth/sidebar navigation adapter compatibility mapping where backend payloads can use legacy keys, and any module-code allowlists or caches. Add the platform module, permissions, and sidebar template in backend provisioning so a clean deployment exposes the module; do not rely on a manual seed command.

## Verification Checklist

- Confirm all list, add, edit, view, print-preview, and PDF paths work under `/sales/sales-quotation-services`.
- Confirm the Sales sidebar shows **Service Quotation** directly above **Service Invoice**.
- Confirm existing Sales Quotation behavior and routes remain unchanged.
- Confirm only active Services records appear in normal service selection.
- Confirm selecting a service populates service data without displaying inventory-only columns.
- Confirm totals, VAT, CWT, discount, and net amount match the service-line calculations.
- Confirm readonly view blocks all header and row edits.
- Confirm service quotation local storage does not affect `gr8books.salesQuotations` before API wiring.
- Run `npm run lint` and `npm run build` in `gr8bookslite-frontend`.
- When the backend is added, run its typecheck, test, migration, provisioning, and tenant-isolation checks required by the current branch.
