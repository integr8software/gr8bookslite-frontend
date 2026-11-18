# Recurring Transactions — Frontend Design Specification

**Status:** Frontend preview implemented; live execution and accounting integration remain pending.  
**Navigation:** Accounting → Transactions → Recurring Transactions  
**Visual reference:** [Purchase Request overview](../../packages/books/src/ui/purchasing/purchase-request/overview/PurchaseRequestOverviewPage.tsx) and [Purchase Request form](../../packages/books/src/ui/purchasing/purchase-request/form/PurchaseRequestPage.tsx)

## Purpose

Let users define reusable accounting transaction templates, schedule their runs, review generated documents, and inspect execution history. A template is scheduling configuration. Each successful run creates a normal Gr8Books Neo transaction document linked to the template and scheduled period; the template itself is never posted as an accounting document.

This is a frontend design and implementation brief. The Recurring Transactions screen is a local preview backed by browser storage and sample templates. It does not run a scheduler or post documents.

## Implementation status

The frontend now has the four primary tabs, Purchase Request style headers and numbered form sections, read-only view mode, template filtering and CSV export, local status confirmations, and a schedule preview based on frequency, interval, dates, and weekend movement. Generated Transactions and Execution History use empty table states until live data sources exist. The existing Financial Maintenance route remains the canonical route; the proposed Accounting navigation requires a separate coordinated route and module catalog migration. The backend currently exposes no recurring execution API, so document generation, approval, period locking, and durable audit records are not implemented.

## Purchase Request design language

Use the same compact ERP layout as Purchase Request:

| Element | Recurring Transactions treatment |
| --- | --- |
| Page header | `ModuleHeader` with an eyebrow, title, short description, and dark-blue primary action. |
| Summary | Compact `ModuleStatisticCards` immediately under the header. Each applicable card filters its list. |
| Record lists | Dense `ModuleTable` with a gray header, visible cell divisions, compact rows, sorting, pagination, and an embedded filter toolbar. |
| Forms | Thin add/edit/view routes; a shared form page with a header, numbered `TransactionSection` panels, bordered fields, and clear labels with `*` for required fields. |
| Entries | `ModuleDataEntry` for editable accounting lines, with a read-only view mode and visible validation errors. |
| Actions | `moduleHeaderActionClassNames.primary` for the main dark-blue action; existing secondary/danger styles and `AppDialog` for consequential actions. |
| Approval and audit | The shared approval/audit presentation used by Purchase Request, adapted for template events and generated document links. |

Use the repository's `darknavy`, `offwhite`, `skyblue`, `coralpink`, and `citron` tokens. Keep the page at `gap-3` or the same compact spacing as Purchase Request, use white bordered panels, and retain visible focus states. On narrow screens, stack cards and form columns; allow dense tables to scroll horizontally without hiding actions.

## Navigation and screens

The four primary tabs are **Dashboard**, **Recurring Templates**, **Generated Transactions**, and **Execution History**. The selected tab should be reflected in the URL so refresh and back/forward navigation preserve it. The existing Financial Maintenance route is `/books/financial-maintenance/recurring-transactions`; moving it to Accounting is a separate navigation and route migration. If the route changes, update the route constant, module catalog, sidebar mapping, help references, and a compatibility redirect together.

| Tab | Main content | Primary actions |
| --- | --- | --- |
| Dashboard | Summary cards for active templates, due soon, awaiting approval, generated this month, and failed runs; upcoming schedule and recent exceptions tables. | New Template; open a due run or failed attempt. |
| Recurring Templates | Search and filters for type, frequency, status, generation mode, and next-run date; template table and optional selected-row preview. | New Template, View, Edit, Duplicate, Pause/Resume, Export. |
| Generated Transactions | One row per generated document, with template and period links, document reference, amount, generation mode, approval/posting status, and generated time. | Open normal transaction document; open source template. |
| Execution History | One row per run attempt or manual action, including skipped and failed attempts, actor, timestamp, scheduled period, result, reason, and linked document when present. | View run detail; retry an eligible failed run after validation. |

Keep scheduled items visible on Dashboard. A skipped period appears in Execution History with its reason, so it does not vanish from the audit record.

### Screen sketch

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ Accounting / Transactions                                      [+ New Template]│
│ Recurring Transactions · Automate repeated accounting documents             │
├──────────────────────────────────────────────────────────────────────────────┤
│ Dashboard | Recurring Templates | Generated Transactions | Execution History │
├──────────────────────────────────────────────────────────────────────────────┤
│ [Active 18]  [Due soon 4]  [For approval 2]  [Generated 12]  [Failed 1]    │
├──────────────────────────────────────────────────────────────────────────────┤
│ Search templates  | Type | Frequency | Status | Next-run range | Reset/Export│
│ Template          Type        Frequency  Next run    Mode       Status Actions│
│ Monthly rent      AP Voucher  Monthly    Nov 01      Approval   Active  ⋯     │
└──────────────────────────────────────────────────────────────────────────────┘
```

## Template add, edit, and view

Follow Purchase Request's page header and numbered section layout. The header shows **New Recurring Template**, **Edit Recurring Template**, or the template name, plus a status badge. Actions are Back, Save as Draft, Preview Schedule, and Save/Submit. View mode is read-only and exposes permitted Edit, Pause/Resume, and audit actions. Confirm save, pause, resume, skip, and retry through `AppDialog` with an exact effect stated in the dialog.

1. **Template Details:** name, transaction type, source document or default entries, party when applicable, description, responsibility center, project, currency, fixed amount, and remarks. Show only fields relevant to the selected document type.
2. **Schedule Rules:** daily, weekly, bi-weekly, monthly, quarterly, semi-annual, and annual frequencies; repeat interval; applicable day/date; start date; optional end date; computed next run; weekend/holiday handling; and an explicit skipped-period policy. Show a preview of upcoming dates that responds to edits.
3. **Default Entries:** use the transaction type's normal line-entry pattern. Show debit, credit, tax, totals, and balance where relevant. A journal entry cannot become eligible for auto posting while debits and credits differ.
4. **Generation and Approval:** choose **Automatic**, **Generate for Approval**, or **Manual**. Explain the resulting document status inline. Display required authorization and approval routing; disable Automatic when the user or template is not authorized.
5. **Attachments, Links, and Audit:** reusable attachments where supported, created/edited/approved/paused/resumed events, and links to generated documents. Display each generated document's own approval and posting status separately from the template status.

The form must preserve entered values when validation fails and focus the first invalid field. Draft saving may accept incomplete fields; activation or approval must enforce the full validation set. Use real labels and accessible error text. Do not imply that a schedule preview has generated a document.

## Transaction types

Use the existing document workflow for each generated record. The UI should offer a type only when a target document workflow and backend generation path exist.

| Template type | Example | Generated document |
| --- | --- | --- |
| Journal Entry | Monthly depreciation | Journal Voucher |
| Sales Invoice | Monthly service fee | Sales Invoice |
| Accounts Payable | Utility bill | AP Voucher |
| Cash Disbursement | Monthly lease payment | Disbursement Voucher |
| Accounts Receivable | Scheduled customer billing | AR Entry, subject to an available target workflow |
| General Ledger Adjustment | Monthly accrual | Adjusting Journal, subject to an available target workflow |

The current preview uses `Billing Invoice` and `Cash Receipt` labels and supports five type choices. Align names and target routes with real document modules before exposing the broader table above. Do not silently map an unsupported type to a different document.

## State and action behavior

**Template states:** Draft, Active, Paused, Completed. A template is Completed when its end condition is reached. Pause and Resume update scheduling eligibility and append an audit event. Editing a template does not rewrite documents already generated from earlier runs.

**Run results:** Scheduled, Processing, Generated Draft, For Approval, Posted, Skipped, Failed, and Blocked by Closed Period. Display run status separately from the generated document's approval/posting status. A failed run keeps its error reason and can be retried only through an authorized action. A skipped period records who skipped it and why.

**Duplicate protection:** Treat `(template ID, scheduled period)` as one occurrence. Disable a second Run Now action while processing and surface the existing generated document if a completed occurrence already exists. The server must enforce this rule, including repeat scheduler invocations and concurrent requests; a disabled button alone is insufficient.

**Period locking:** Before generation/posting, validate the target accounting period. If closed, record a blocked attempt and present the approved rescheduling action; never quietly change the posting date. Show the original scheduled period and the authorized replacement date together.

**Automatic posting:** Require a valid active template, authorized mode, open period, valid source document, balanced journal lines where applicable, and successful duplicate check. Otherwise generate a draft or approval request according to policy and show the reason. Never mark a run Posted simply because a template is set to Automatic.

**Amounts:** Fixed amount in the first implementation. Keep formula-based or variable amounts out of the active form until calculation and review rules exist. Display currency and exchange rate on generated records where applicable.

## Frontend structure and integration

Current code lives under `app/books/financial-maintenance/recurring-transactions/` and `packages/books/src/{ui,hooks,data,types,constants,services,validations}/financial-maintenance/recurring-transactions/`. Preserve thin routes and the product-first separation required by `AGENTS.md`. When implementing the four-tab design, prefer focused `Dashboard`, `TemplateList`, `GeneratedTransactions`, and `ExecutionHistory` components and hooks under the owning feature. Keep table columns, option lists, and hrefs in constants; API access in services; Zod and cross-field validation in validations; and UI state in hooks.

The current `RecurringTransactionsService.ts` stores templates in `localStorage`, and the existing list contains sample scheduled/generated/exception rows. Replace these with backend data before claiming live generation, posting, approval, duplicate prevention, period locking, or audit history. The generated-document view should link to the normal transaction route and show the originating template ID and scheduled period. Export the filtered template list as CSV with the visible column names; escape values and avoid exporting hidden sensitive fields.

## Acceptance criteria

- The four tabs, filters, tables, cards, and add/edit/view pages match Purchase Request's compact header, spacing, borders, table density, and action styling.
- Creating, editing, duplicating, pausing, resuming, filtering, and exporting templates give clear feedback and preserve data on validation failure.
- Schedule preview responds to frequency, interval, start/end dates, and skip rules; next run is derived from the schedule rather than a hardcoded date.
- Generated Transactions links to a real document and its source template; Execution History contains success, skipped, failed, and blocked attempts with actor and timestamps.
- One template and scheduled period cannot produce duplicate live documents, including concurrent or repeated runs.
- Approval, journal balance, authorization, and closed-period checks gate posting; failures remain visible and actionable.
- Keyboard navigation, labeled controls, focus states, responsive tables, empty/loading/error states, and accessible confirmation dialogs work throughout.

No iframe URL was included with the request. Any embedded preview should be labeled as sample data until connected to the live transaction services.
