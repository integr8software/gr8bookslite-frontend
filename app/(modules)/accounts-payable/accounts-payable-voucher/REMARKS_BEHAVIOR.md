# Standard Transaction Remarks Field Specification & Behavioral Blueprint

> **Standard Component**: Module Header Remarks (`remarks`)  
> **Applicability**: Core Transaction & Accounting Modules  
> **Pattern Type**: Canonical Transaction Header Field Standard  
> **Target Field**: `remarks` (Header-level transaction narrative, business purpose, or justification)

---

## 1. Executive Summary & Field Purpose

The **Remarks** (`remarks`) field serves as the central header-level narrative explanation, business purpose, or justification for a transaction document. 

Rather than functioning solely as an isolated memo, the Remarks field operates under a cohesive set of architectural behaviors across the transaction lifecycle:

1. **Upstream Document Sourcing**: Automatically populated when copying from upstream source documents while preserving existing user entries when the source remarks are blank.
2. **Line Item Fallback**: Automatically propagates as the default fallback `particulars` for grid lines (e.g., detail lines, expense lines, or accounting entries) when line-level narratives are omitted or reset.
3. **General Ledger Synchronization**: Directly synchronizes to the underlying General Ledger journal entry header (`journalEntryHeader.remarks`) upon posting double-entry accounting transactions.
4. **Official Document Printouts & PDF**: Feeds into the standard document print header `"FOR:"` section and serves as the primary fallback for the document's `"PARTICULARS:"` section.
5. **Full Search Integration**: Fully indexed and searchable across both frontend client-side filters and backend database search queries.

---

## 2. Technical Identity & Data Contract

### 2.1 Frontend Type Specifications

| Layer / Model | Type / Identifier | Definition | Behavioral Role |
| :--- | :--- | :--- | :--- |
| **Record Shape** | `[Module]Record` | `remarks: string;` | Stored in the persisted transaction record |
| **Form Values** | `[Module]FormValues` | `remarks: string;` | Maintained in reactive form state |
| **Form Errors** | `[Module]FormErrors` | `remarks?: string;` | Holds validation error messages |
| **Default State** | Initial Form Values Factory | `remarks: ""` | Initialized to an empty string on new form creation |
| **Column Definition** | Table Columns Config | `key: "remarks"`, `label: "Remarks"`, `w-[18rem]` | Overview table column configuration |

### 2.2 Backend & Database Specifications

| Layer / Model | Entity / Schema | Definition | Constraints |
| :--- | :--- | :--- | :--- |
| **Database Table** | Primary Transaction Table | `remarks String? @db.VarChar(500)` | Nullable, max 500 characters |
| **Create DTO** | `Create[Module]Dto` | `@IsOptional() @IsString() @MaxLength(500) remarks?: string \| null;` | Validated by backend validation pipe |
| **Update DTO** | `Update[Module]Dto` | `@IsOptional() @IsString() @MaxLength(500) remarks?: string \| null;` | Validated on record updates |
| **GL Journal Header** | `journal_entry_headers` | `remarks String? @db.VarChar(500)` | Mirrored during GL journal entry creation |

---

## 3. UI & Form Interaction Behavior

### 3.1 Layout & Visual Placement
The `remarks` field is rendered inside the primary document header section:
- **Placement**: Left column of the 2-column header layout, directly following party contact details.
- **Control Component**: Custom `TextareaField` wrapping `AppLimitedTextarea`.
- **Element Identifiers**: `name="remarks"`, `id="[module]-remarks"`.

```
+-----------------------------------------------------------------------------------------+
| [Header Left Column]                              | [Header Right Column]               |
| Party / Payee:       [ AppAdvancedDropdown ]      | Document No:      [ DOC-2026-0001 ] |
| Address:             [ Read-only text ]           | Document Date:    [ 2026-09-14 ]    |
| Contact Person:      [ TextField ]                | Due Date:         [ 2026-10-14 ]    |
| Contact No:          [ TextField ]                | Terms:            [ 30 Days v ]     |
| Remarks:             [ AppLimitedTextarea       ] | Status:           [ Draft (badge) ] |
|                      [ (Characters remaining: ) ] | Total Amount:     [ 150,000.00 ]    |
+-----------------------------------------------------------------------------------------+
```

### 3.2 Form Component UX Mechanics
- **Component**: `AppLimitedTextarea`
- **Character Constraint**: Hard limit of **500 characters** (`maxLength={500}`).
- **Live Counter**: Displays `Characters remaining: {500 - length}` beneath the textarea.
- **Dynamic Resizing**: Permits vertical resizing (`resize-y`) with minimum height set to `min-h-24`.
- **Placeholder Handling**:
  - In editable mode: `"Enter a description or notes if needed..."`.
  - In read-only mode: Displays `"No description"` if empty.

### 3.3 Dynamic Field Management
- **Visibility Control**: Wrapped in `FieldShell` with `useModuleFieldVisibility(["Remarks"])`. If the tenant administrator toggles off "Remarks" in Field Management, the input and label are unmounted.
- **Requirement Mark**: Supported by `ModuleFieldRequiredMark fallbackRequired={false} label="Remarks"`. The field remains optional by default unless configured otherwise.

### 3.4 Read-Only & Mode Locking
- In **`view` mode**: Disabled and styled with read-only styling (`disabled:bg-darknavy/[0.03]`).
- In **`edit` mode**: If the record has transitioned to terminal or non-editable statuses (e.g., `Posted`, `Cancelled`, `Closed`), the field is locked as read-only.
- In **`add` mode**: Always fully interactive.

---

## 4. Validation & Sanitization Rules

### 4.1 Frontend Validation (Zod)
```typescript
const headerSchema = z.object({
  // ... other header fields
  remarks: z.string().max(500, "Remarks must be 500 characters or fewer."),
  // ...
});
```
- **Rule**: String length $\le 500$.
- **Optionality**: Optional (empty string passes validation).
- **Error Presentation**: Rendered directly below the input in red (`text-coralpink`, `text-xs font-semibold`).

### 4.2 Data Normalization & Sanitization
- **During Form Initialization / Hydration**:
  ```typescript
  const remarks = record.remarks.trim();
  ```
- **Before Save / Submission**:
  ```typescript
  remarks: syncedValues.remarks.trim(),
  ```

---

## 5. Copy-From Sourcing Dynamics

When populating the transaction from an upstream document (such as a Purchase Order, Requisition, Billing Statement, or Prior Voucher) via a copy action:

```mermaid
flowchart TD
    Source[Select Upstream Copy Source] --> CheckRemarks{Does source have remarks/particulars?}
    CheckRemarks -->|Yes| SetRemarks[remarks = source.remarks || source.particulars]
    CheckRemarks -->|No| RetainCurrent[remarks = current.remarks]
```

### Sourcing Priority Rule
```typescript
remarks: sourceRecord.remarks || current.remarks,
```
- **Source Has Remarks**: Overwrites the header remarks with the upstream document's remarks or particulars.
- **Source Has Empty Remarks**: Preserves whatever remarks the user has already entered in the current form.

---

## 6. Cascading Fallback Behaviors

The header `remarks` acts as the foundational descriptive fallback across multiple subcomponents:

### 6.1 Grid Lines Fallback on Row Reset
When a user clears or deletes all detail/expense rows in the transaction data entry grid, the system generates a default row seeded directly with the current header remarks:
```typescript
nextLines.length > 0
  ? nextLines
  : [createDefaultGridLine(1, { particulars: current.remarks })]
```

### 6.2 Record Hydration Particulars Fallback
When loading an existing record into the form, any line item lacking an explicit `particulars` narrative automatically inherits the header `remarks`:
```typescript
function getParticularsWithRemarksFallback(particulars: string | null | undefined, remarks: string) {
  const normalizedParticulars = particulars?.trim() ?? "";
  return normalizedParticulars || remarks.trim();
}
```

### 6.3 General Ledger Synchronization
- **Journal Entry Header**: When generating GL journal voucher entries upon saving or posting, the transaction's header `remarks` is written directly into `journalEntryHeader.remarks`:
  ```typescript
  await tx.journalEntryHeader.create({
    data: {
      // ...
      remarks: transactionHeader.remarks,
      // ...
    }
  });
  ```
- **GL Line Particulars Fallback**: When reconstructing journal entry rows, any entry lacking a line-specific particular falls back to the journal header remarks:
  ```typescript
  particulars: entry.particulars ?? header.remarks
  ```

---

## 7. Reports, PDF Generation & Printouts

The `remarks` value plays a central role in both the printed PDF document and the in-app report preview dialog:

```
+-----------------------------------------------------------------------------------------+
| [OFFICIAL TRANSACTION VOUCHER]                                                          |
| Payee:        Supplier Corporation            Voucher No:  DOC-2026-0001                |
| Address:      123 Corporate Blvd              Date:        09/14/2026                   |
| AMOUNT:       ONE HUNDRED FIFTY THOUSAND PESOS ONLY                                     |
| PARTICULARS:  Monthly Cloud Hosting Fees      Due Date:    10/14/2026                   |
| FOR:          Monthly Cloud Infrastructure & Server Subscription for September          |
+-----------------------------------------------------------------------------------------+
```

### 7.1 Report Header "FOR:" Line
- **In PDF Export & In-App Preview**:
  ```typescript
  text: [{ text: "FOR: ", bold: true }, values.remarks || values.terms || "-"]
  ```
- **Evaluation Priority**:
  1. `values.remarks` (if non-empty)
  2. `values.terms` (fallback if remarks is blank)
  3. `"-"` (if both are blank)

### 7.2 Report Header "PARTICULARS:" Line
```typescript
export function getReportParticulars(values: FormValues) {
  return values.detailLines.find((line) => line.particulars.trim())?.particulars.trim() || values.remarks.trim() || "-";
}
```
- If no individual grid line has an explicit particular, the header `remarks` serves as the primary fallback before displaying `"-"`.

---

## 8. Overview Grid & Search Integration

### 8.1 Table Column & Tooltip Rendering
- **Table Column Configuration**: Key `"remarks"`, Label `"Remarks"`, default width `w-[18rem]` (`260px`).
- **Visual Clamping**: Truncated to a maximum of 3 lines using Tailwind class `line-clamp-3 whitespace-pre-line leading-5`.
- **Empty State**: Displays `"-"` when whitespace-only or empty.
- **Tooltip Hover**: When remarks are present, the cell is wrapped in a `ModuleTooltip` (`title="Remarks"`, `description={normalizedRemarks}`, `contentClassName="max-w-sm whitespace-pre-line"`), allowing users to read full multi-paragraph notes on hover without expanding row heights.

### 8.2 Client-Side List Filtering
```typescript
const searchable = [
  record.transactionNo,
  record.partyCode,
  record.partyName,
  record.remarks,
]
  .join(" ")
  .toLowerCase();

return searchable.includes(normalizedQuery);
```

### 8.3 Backend API List Search
Included in the database query's `OR` search conditions:
```typescript
searchConditions.push(
  { transactionNo: { contains: search, mode: 'insensitive' } },
  { partyCodeSnapshot: { contains: search, mode: 'insensitive' } },
  { partyNameSnapshot: { contains: search, mode: 'insensitive' } },
  { remarks: { contains: search, mode: 'insensitive' } },
);
```

### 8.4 Search Guidance & Placeholders
- **Search Placeholder**: `"Search by voucher no. or remarks"`
- **Empty State Description**: `"Try another voucher no., remarks, date range, amount range, or status."`

---

## 9. Reusable Implementation Checklist for Other Modules

When implementing this standard Remarks behavior in a new module, ensure the following steps are followed:

- [ ] **Type Contract**: Add `remarks: string;` to `[Module]Record` and `[Module]FormValues`.
- [ ] **Validation**: Enforce `z.string().max(500, "Remarks must be 500 characters or fewer.")` in the Zod header schema and `@MaxLength(500)` on the backend DTO.
- [ ] **UI Component**: Use `AppLimitedTextarea` with `maxLength={500}`, wrapped in `FieldShell` with `useModuleFieldVisibility(["Remarks"])`.
- [ ] **Copy-From Sourcing**: Implement the priority rule `remarks: source.remarks || current.remarks`.
- [ ] **Line-Item Cascade**: Seed new/empty lines with `particulars: current.remarks`, and apply `getParticularsWithRemarksFallback` during hydration.
- [ ] **GL Posting**: Mirror `remarks` into `journalEntryHeader.remarks` when generating accounting records.
- [ ] **Print / PDF**: Bind `values.remarks || values.terms || "-"` to the `"FOR:"` row, and use `remarks` as the particulars report fallback.
- [ ] **Overview Table**: Use 3-line clamping with `ModuleTooltip` and include `record.remarks` in search filters.
