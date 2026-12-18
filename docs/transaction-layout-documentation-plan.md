# Standard Transaction Form Layout Plan

Status: Proposed

## Purpose

Define a reusable, responsive layout for transaction add and edit pages. The supplied reference screens guide the presentation: page title and actions, numbered form sections, editable transaction grids, and supporting information alongside the form. Module fields, calculations, and business rules remain module-specific.

## Existing layout ownership

- `MainLayout` renders `MainPageHeader` before the route content. `MainPageHeader` displays the breadcrumb trail.
- `MainLayout` does not render the visible transaction page title or description. Transaction pages provide those through `ModuleHeader` (for example, `PurchaseRequestPageHeader`).
- Route `metadata.title` sets the browser tab title; it is not the visible form heading.
- Keep one visible title in `ModuleHeader`. Do not add a duplicate title to `MainLayout` or the transaction form shell.

## Page structure

```text
MainLayout
  MainPageHeader: breadcrumbs
  Transaction form
    ModuleHeader: module title, description, actions
    Main column                       Support column
    1. Transaction Information        Attachments
    2. Party and Allocation           Approval Workflow
    3. Data Entry                     Status History
       Accounting Entries (when used)
```

Decision 2026-11-23 (supersedes the earlier sticky-header guidance in this document): the title header and the process flow tracker are not sticky. They scroll with the page, following the Purchase Request layout. A `grid gap-5` page holds the `ModuleHeader` panel, then `ModuleTransactionTracker`, then the form. While loading, pages show `TransactionActionPageSkeleton` (or their module skeleton), and process trackers keep their step frame instead of loading text. Use one page scroll; a dense grid may scroll horizontally within its own region.

Decision 2026-12-15: the process flow tracker hides blank steps. It shows the linked source documents, the current document, and then every step up to the last linked document plus the next one. A document opened on its own shows only itself and its next step, for example `APV > Choose document`. The rule lives in `packages/src/products/books/data/transaction-screen/ModuleTransactionTrackerData.ts`. The Cash Advance process tracker filters its own stages and opts out with `showAllSteps`. The Purchase Request starts the purchasing flow, so it also opts out and always shows `PR > PO > APV > Choose document`.

## Form header

Use the existing `ModuleHeader` for the title, description, and action slot. Extend or wrap it for the shared transaction form behavior and responsive presentation.

**Left:** display a mode-aware title such as “Add Purchase Order” or “Edit Purchase Order” and a concise module description.

**Right:** show actions in this order: **Back**, **Save as Draft**, **Preview**, **Copy From**, then the primary action.

| Action | Behavior |
| --- | --- |
| Back | Return to the module list or prior record context. Use the existing unsaved-changes guard. |
| Save as Draft | Save recoverable form data using the module’s draft rules. Do not submit it for approval. |
| Preview | Preview current form values, including unsaved changes. If preview requires a saved record, disable the action with an explanation. |
| Copy From | Reuse `AppCopyFromDropdown` where the module has eligible source records. Warn before replacing entered values and follow the module’s source-reference rules. |
| Primary action | Use the shared action component for label, loading/disabled state, and dispatch. Keep validation and persistence in the module hook. |

Primary action by mode and workflow:

| Form state | Label | Behavior |
| --- | --- | --- |
| Add, no active approval workflow | Save | Validate and create the transaction. |
| Add, active approval workflow | Submit for Approval | Validate, create, then submit through the module’s approval operation. |
| Edit | Update | Validate and persist edits. Follow the module’s existing approval rules for edited records. |

Resolve workflow state for the active company and module before enabling the add-mode primary action. During lookup, show a pending state; if lookup fails, show an error and keep the action unavailable. Prevent duplicate requests and retain entered values after a failed request.

## Numbered form sections

Render each section as a card with a visible number and heading. Keep the common field order consistent while allowing module-specific fields where they belong.

### 1. Transaction Information

Common fields: **Transaction No.**, **Transaction Date**, **Currency**, and **Status**. Treat generated transaction numbers and system-managed statuses as read-only when controlled by the module. Use configured defaults and module validation for dates and currency.

### 2. Party and Allocation

Common fields: **Party Name**, **Party Code**, **Responsibility Center**, **Responsibility Center Code**, **Project Name**, **Project Code**, and **Remarks**. Keep each name close to its code. Populate codes from the selected record and make them read-only unless that module permits direct editing. Show which fields are optional; use a multiline remarks field and the module’s configured character limit.

Fields such as terms, due date, exchange rate, fund, or supplier address may be added to the most relevant section. Do not impose fields or requirements from one reference module on all transactions.

### 3. Data Entry and Accounting Entries

Place the transaction’s editable line or item grid under **Data Entry**. When the transaction uses accounting rows, place **Accounting Entries** immediately after it or in a clearly labeled tab within this section. Keep both reachable in the mobile reading and keyboard order. Show calculated totals and validation or balance state next to the relevant grid.

Reuse `ModuleDataEntry` for spreadsheet-like line editing and `AccountingEntryTable` for supported accounting grids. Column definitions, row defaults, calculations, and validation stay module-specific. Omit the accounting subsection for modules that do not use it.

## Support column

Place these cards to the right of the main form on wide screens and after the main form on narrow screens.

- **Attachments:** show file count, upload control, existing files, progress, errors, and allowed file actions. Reuse `TransactionFileAttachmentFields` and honor module read-only state and file rules.
- **Approval Workflow:** show configured ordered steps and actual current status/actor when available. Show an empty state or omit the card when no workflow is configured; never show sample approvers as live data.
- **Status History:** show persisted status events in chronological order with actor and timestamp. Distinguish approval steps from transaction status changes. Show an empty state for a new record and refresh after save, update, or submission.

These cards do not replace the primary save or submit action in the header.

## Responsive behavior

| Viewport | Layout and interaction |
| --- | --- |
| Wide desktop | Main form and support column side by side. Give most width to the main form. |
| Tablet or narrow desktop | Stack support cards beneath the main form when two columns become cramped. Let header actions wrap cleanly. |
| Phone | Use one column and full-width cards. Keep the title and primary action reachable; secondary actions may move into an accessible overflow menu. Contain horizontal grid scrolling within the grid and prevent page-wide horizontal overflow. |

Preserve this mobile reading order: title and actions, sections 1–3, attachments, approval workflow, status history. Use content-driven breakpoints. Compact the sticky header on small screens so it does not occupy most of the viewport.

## Accessibility and states

- Use semantic headings, real labels, visible required markers, and errors associated with their fields.
- Provide visible keyboard focus and accessible names for icon-only controls.
- Ensure the sticky header does not cover focused controls or validation navigation targets.
- Support keyboard and touch interaction for header actions, attachments, section tabs, and grid controls.
- Represent loading, disabled, empty, success, and failure states. Preserve form data after failures.

## Implementation plan

1. Extend or wrap `ModuleHeader` to support the shared transaction action order and sticky responsive behavior without duplicating the breadcrumb or page title.
2. Add a shared transaction form shell for the numbered cards and support column. Pass module content through named slots.
3. Add a reusable primary action driven by mode, resolved workflow state, loading state, and module handlers.
4. Migrate one module with both data and accounting grids, then a module without accounting entries. Keep each module’s field mapping, calculations, defaults, and validation intact.
5. Reuse `AppCopyFromDropdown`, `TransactionFileAttachmentFields`, `ModuleDataEntry`, and `AccountingEntryTable` where supported, and connect the side cards to actual data.
6. Roll out by module and check add, draft, preview, copy, edit, attachment, and approval flows.

Keep shared UI in `app/src/shared/ui/`; state and orchestration in hooks; module defaults and mappers in data; types in types; and Zod rules in validations. Keep route files thin.

## Acceptance criteria

- The breadcrumb remains owned by `MainLayout` / `MainPageHeader`; the visible transaction title and description are rendered once by `ModuleHeader`.
- Add and edit pages show the ordered actions and the correct primary label for mode and workflow state. An unresolved workflow cannot silently enable Save.
- Common fields appear in their designated sections with correct name/code relationships and system-managed read-only behavior.
- Supported data and accounting grids retain their module-specific calculations and validation.
- Attachments, workflow, and status history use actual record data and have clear pending, empty, and error states.
- Desktop, tablet, and phone layouts have no overlapping controls or page-wide horizontal overflow; actions work with keyboard and touch.
- Existing draft, preview, copy-from, create, update, and approval behavior remains available during migration.

## Reference interpretation

The Purchase Request screen illustrates numbered sections with attachment, workflow, and history cards at the side. The Accounts Payable Voucher, Purchase Order, Petty Cash Replenishment, and Petty Cash Voucher screens illustrate header actions, paired party/code fields, and transaction grids. Screenshots guide layout only; their example data, module-specific fields, and differing tabs are not universal requirements.
