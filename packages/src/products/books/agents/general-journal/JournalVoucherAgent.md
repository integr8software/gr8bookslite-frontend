# Journal Voucher Module Guide

Use this guide when working on the General Journal > Journal Voucher feature.

## Main Folders

- `app/books/general-journal/journal-voucher/`
  Thin Next.js routes for list, add, edit, and view pages.

- `packages/src/products/books/ui/general-journal/journal-voucher/`
  React page components, table rows, form header, not-found state, and the Data Entry table.

- `packages/src/products/books/hooks/general-journal/journal-voucher/`
  React Query cache, list state, form state, line-entry behavior, totals, validation orchestration, save, and status actions.

- `packages/src/products/books/data/general-journal/journal-voucher/`
  Form defaults, line factories, record mappers, Copy From helpers, totals, and amount formatting.

- `packages/src/products/books/constants/general-journal/journal-voucher/`
  Href, status/currency options, action copy, pagination key, and Data Entry column configuration.

- `packages/src/products/books/types/general-journal/journal-voucher/`
  TypeScript-only record, form, line, status, error, and action-mode shapes.

- `packages/src/products/books/validations/general-journal/journal-voucher/`
  Zod-backed form and line validation rules.

- `packages/src/products/books/services/general-journal/journal-voucher/`
  Live API calls, payload and response mapping, and query key factories.

## Frontend Behavior

The module has:

- List page with search, filters, totals, and status- and permission-dependent actions. Its Amount column displays the same debit total used by the Amount Range filter. View, edit, cancel, and restore use the supported status flow.
- Add/edit/view pages under `/add`, `/edit/[recordId]`, and `/view/[recordId]`.
- Header fields with remarks, currency type, and currency rate on the left.
- Header fields with transaction number, document date, and status on the right.
- A shared `ModuleDataEntry` accounting grid, matching the Data Entry surface used by Disbursement Voucher.
- Source details and a separate accounting grid. The form hook derives expense and tax lines and applies CA liquidation logic when it detects a copied employee advance. Read-only accounting displays persisted journal lines.
- Transaction Details offers an import action on editable vouchers, following the Disbursement Voucher detail import flow. It accepts XLSX, CSV, TSV, or pasted spreadsheet cells; offers AI-assisted header mapping through JV's `POST /import/analyze` endpoint with abbreviations and close header variants (including `Name` for Party Name), plus reusable saved mappings/uploads; maps Disbursement Type, Party Name, Gross Amount, and Particulars; searches Party Maintenance for missing names; and previews Disbursement Type and party matches before adding rows. The Disbursement Type value validates against DISBURSEMENT maintenance names, not chart account titles or codes. Exact and unique matches display as text; only ambiguous or unmatched values show a selector. Invalid rows must be resolved or removed. Imported rows pass through the normal detail update path so party tax defaults and generated accounting remain consistent.
- **Copy From → Cash Advance Disbursement** groups effective posted CV/DV releases by Cash Advance record ID before search, filters, sorting, and pagination. Each row shows the total released amount, latest release date, and current unliquidated release balance. A zero-balance CA remains visible but cannot be selected. CA Module Settings defaults JV release handling to Combined: applying a CA copies all currently eligible releases into one JV, allocating each release's available amount. Employee Payable from an earlier partial release does not consume a later release. Separate mode prompts for one eligible CV/DV release and the backend rejects a multi-release JV. Keep each release's CV/DV reference and separate advance-credit accounting line; the backend checks source reservations, same-CA membership, per-source amounts, and the CA-wide total.
- When a JV copies multiple releases, its workflow tracker names the CV/DV documents and offers a dropdown of those copied references. Resolve View links from the CA settlement documents by release type and document number; keep the reference list limited to releases actually copied into this JV.
- For an unposted Cash Advance liquidation JV, compare copied release amounts with entered net expenses to preview unused advances and required reimbursement disbursements. Use the copied amounts for partial/separate releases. For multiple employees, require expense assignment to the matching employee and show each employee's balance separately; never net one employee's refund against another's reimbursement. Show only the AR/CR/OR receipt modules allowed by the CA settlement settings and user permissions in the workflow tracker; unconfigured settings default to AR. Clicking a receipt on an editable eligible JV confirms saving/submitting the JV; open receipt Add only if the save posts the JV, otherwise open the saved JV to await approval. Posted JV links use backend outstanding amounts, permissions, classification and pending-document guards. Excess expenses add Needs disbursement choices for reimbursement CV or DV, according to module permissions; open the selected voucher only after posting and eligibility checks. Exact liquidation retains the CA → CV/DV → JV tracker. Multi-employee settlement creation remains blocked by the backend; display its warning during preview as well as after posting.
- A posted liquidation JV view may offer reimbursement CV/DV even when another JV in the same Cash Advance credited Employee Payable. Build both links with the settlement summary's reimbursement JV ID. Copy From must wait for the latest settlement candidates and use the matching Cash Advance's eligible reimbursement source. When excess expenses exist but final liquidation is not reconciled, show the settlement warning instead of an actionable voucher link. A posted liquidation JV has no separate Cash Advance Settlement section: its workflow tracker turns an empty Settlement step into clickable alternatives (Reimbursement DV or CV; Return Fund OR, CR or AR) that open the new document directly. `getCashAdvanceSettlementActionState` (`data/cash-disbursement/cash-advance/CashAdvanceSettlementActionData.ts`) decides them with the same rules as the Cash Advance view buttons: outstanding balance, no pending settlement document, no classification warning, Module Settings refund types and destination, and create permissions. Outstanding reimbursement, in-progress, classification, reimbursement and historical notes show in the liquidation summary.
- In the Cash Advance process (copied employee advance, advance-clearing lines, or a resolved CA), the detail grid is titled **Liquidation Details**, labels its party column **Vendor Name** (unless the user renamed it), and hides the copied CV/DV release rows. Those rows stay in `sourceDetails` because accounting and the save payload need them. The **Cash Advance Liquidation Summary** section (`JournalVoucherLiquidationSummarySection`, model from `createJournalVoucherLiquidationSummary`) shows the CA header, Total CA Released (A = settlement `amounts.released`), Previously Liquidated (B = the backend `amounts.liquidated`, minus this JV's C when it is already posted; the history lists only `POSTED` JVs, compared case-insensitively because the API returns the raw enum) and Current Liquidation (C = net expenses of the JV-source rows). Remaining is A − B − C; Over-Liquidated is B + C − A. It also shows the liquidation history and a View CA Ledger link. Under-liquidation shows an amber warning and over-liquidation a red one with the formula. Both are warnings only; saving is not blocked, and the multi-employee notices and classification warning live in this section. The section has no Continue buttons; the next document is chosen from the workflow tracker (see below). The section is hidden for Cancelled and Disapproved JVs and shows loading/Retry instead of zero balances. Sections after it are numbered sequentially.
- While the JV is not posted, the workflow tracker's settlement stage previews this JV's copied-release outcome, the same comparison that builds the Settlement choices: **Return Fund (AR/CR/OR)** for an unused advance, or **Reimbursement (CV/DV)** for excess expenses. Other unliquidated releases or pending JVs keep the CA-wide amber warning but do not change the next step, but only until settlement documents exist. A posted JV uses the backend outcome. In add and edit, when the CA settlement permits it, the Settlement step is replaced by clickable alternatives: **Disbursement Voucher** or **Cash Voucher** for a reimbursement, and the allowed AR/CR/OR for a refund. Each saves the JV (For Approval) and then opens the chosen document with `sourceCaNo` and `settlement`. Options follow the reimbursement permissions, allowed refund document types and refund destination rules, and are hidden while a classification warning is shown.
- Document references, approval and audit history, attachments with optional OCR, and preview/PDF. OCR maps extracted data into editable form values through `services/ocr/mappers/JournalVoucherOcrMapper.ts`. Posting still requires normal validation.

## Data Entry Rules

The journal line grid uses `ModuleDataEntry` from:

```text
packages/src/products/books/ui/editable-entry-tables/ModuleDataEntry.tsx
```

Keep line state and row actions in the hook. Keep column ids, labels, protected columns, and widths in constants.

Current line columns:

- Account Code
- Account Title
- Particulars
- Party Code
- Party Name
- Responsibility Center
- Ref No.
- VAT Type
- ATC Code
- Debit
- Credit

Required submission and posting rules:

- At least two journal lines.
- Each line needs account code and account title.
- Each line must have either debit or credit, not both.
- Debit and credit totals must balance.
- Currency rate must be greater than zero.
- Drafts may be incomplete. Server accounting validation checks posting amounts, line sides and sequence uniqueness, account references, and balancing. The frontend uses the same constraints for immediate feedback.

## Catalog Registration

The module uses stable permission/module code `JV`.

Registration points already expected for the module:

- Backend module identity: `gr8bookslite-backend/prisma/core/seeds/moduleCatalog.ts`
- Backend system sidebar: `gr8bookslite-backend/prisma/core/seeds/moduleSystemCatalog.ts`
- Frontend module catalog and route map: `packages/src/products/books/data/navigation/ModuleCatalogData.ts`

The backend owns module identity and permission metadata. The frontend owns the route:

```text
/books/general-journal/journal-voucher
```

## Backend integration

The live API is consumed through `JournalVoucherService.ts`. The backend owns numbering, approval-aware lifecycle, source reservation, authorization, and journal persistence. See `gr8bookslite-backend/docs/modules/general-journal/journal-voucher/JOURNAL_VOUCHER_DOCUMENTATION.md` for endpoints, schema, statuses, posting, and backend tests.

### Verified invariants

- Keep `Inclusive`, `Gross Up`, and `None` as the WHT treatment contract. Normalize a blank copied treatment to `None` for save and display it as blank in the detail grid. A label change does not rename persisted `atc*` fields.
- A JV linked to an Employee Advance CV or DV hides withholding and ATC columns from Transaction Details and its column settings. In add and edit, skip party withholding defaults and clear withholding fields before deriving amounts, accounting lines, and the save payload. New expense rows start with VAT Type blank; selecting a party fills its default Input VAT (party `defaultPurchaseInputVatTaxSourceKey`, active codes only), and changing only the account keeps the current VAT. Explicit VAT selections and copied release rows retain their values. Read-only vouchers retain their historical accounting.
- Keep the ordinary JV totals **Total** tied to source detail net disbursement. Hide the Journal Voucher Totals section during Cash Advance processing; posted Cash Advance settlement actions remain available in their own section when applicable. The CA settlement display reads the backend settlement balance. Preserve the posted accounting debit and credit values independently from both. See `packages/src/products/books/agents/cash-disbursement/cash-advance/settlement.md`.
- Keep source selection, tax reconciliation, and JV-specific behavior in the JV module. The posted JV embeds the existing CA-owned settlement actions.
- Save, Update, keyboard submit, draft actions and preview AR/CR/OR clicks call the hook's `requestSave`. Validate before opening the shared save confirmation and revalidate at the final write. Drafts retain header validation and allow incomplete rows. Transaction Details uses row/field messages and the shared Data Entry invalid-cell border, following Cash Advance. Require a posting account and non-zero amount on populated manual details; preserve optional parties, negative amounts, legacy debit/credit details, and blank trailing rows. Multi-employee liquidation requires the matching employee on each expense. Callback-based process steps receive the same hover treatment as linked steps.

## Verification and open coverage

- Run `node --test scripts/test-journal-voucher-cash-advance.cjs` for settlement previews, employee balances and payable accounting, detail validation/messages, incomplete drafts, legacy and negative amounts, receipt-step hover styling and save-confirmation routing. It also covers the liquidation summary model (partial, over, exact, posted-only B, current-JV exclusion, empty expenses, missing settlement), the summary section render (warnings, formula, ledger link, loading/Retry) and the Liquidation Details row filter.
- Run `node --test scripts/test-cash-advance-process-flow.cjs` for the pending Return Fund / Reimbursement tracker label.
- Known pre-existing failure (also fails before the liquidation summary change): "save controls request validation and confirmation before writing, preserving the receipt destination". Its receipt href arrives as `undefined`.
- Browser coverage for the linked CA/JV settlement and live OCR inputs remains open. Keep backend posting rules authoritative and use frontend validation for early feedback.

### Relational detail persistence

The backend stores Transaction Details as JournalVoucherDetail child rows. Keep the sourceDetails API shape, stable editor id and optional database detailId separate. Send partyId and partyCode with a changed Party Name, clear them when removed, and retain date and responsibilityCenterId on round trips. Account Name still selects SERVICE, COLLECTION or DISBURSEMENT maintenance; it is not a PCV disbursement type. Tax and accounting computations are unchanged by the storage refactor.

### Transaction number preview

JV reads useTransactionNumberSetupStore and the generic setup/preview helpers in TransactionNumberSetupData, following Purchase Request. The purchasing numbering helpers re-export those same implementations. JV has no dedicated transaction-number API, client method or query hook. Auto mode displays the temporary preview and locks the add-form number field. Manual mode leaves it editable. Draft reset reapplies the current preview and successful writes invalidate the setup cache. Actual number allocation remains on the backend save/posting path.

### Source-copy recovery and tax identities

Opening Add JV with a CV/DV source starts a fresh form and disables autosave recovery for that source navigation. The source amount is fetched again after form initialization. In Combined mode, the workflow shortcut resolves the source's CA ID and applies all currently eligible releases; Separate mode applies only the source voucher. Ordinary Add/Edit draft recovery is preserved. A company, branch or source change resets workflow initialization and invalidates in-flight copies, so older responses cannot replace the newly selected voucher.

VAT Type and ATC selections resolve stored IDs, source keys and unambiguous legacy codes to current dropdown option values. Saved selections remain visible while party options load or when a historical tax is unavailable. Do not infer a tax identity from a percentage or amount. Backend detail mapping uses the tax foreign-key identity before falling back to stored snapshots. Clearing Party Name still clears the tax defaults and WHT treatment.

Regression verification can exercise the actual useModuleDraft hook with mocked storage and JV's draft policy, along with the existing tax data helpers, without restoring the removed JournalVoucherData.test.ts file. Live browser verification requires browser control enabled in Work settings.

## Fund and Count Sheet links (2026-11-28)

Fund Return (OR/AR/CR) and Count Sheet Settlement (OR/AR/CR/JV) reuse the existing Copy From dialogs. Preserve fund/Count Sheet IDs through draft, save, reload and edit; do not infer them from reference text. Fund and Count Sheet sources cannot be mixed with other transaction sources. Copy amounts account for live linked documents and are revalidated by the backend under the fund lock. Posting and cancellation refresh the fund and Count Sheet caches. See `packages/src/products/books/agents/financial-maintenance/fund-maintenance/README.md`.
