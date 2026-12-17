# Sales Invoice Item Import

The editable Invoice Items grid uses the Sales Quotation import dialog for pasted spreadsheet rows or CSV/TSV files. Item matching, quantity and price validation, optional Sales discount matching, saved mappings, and preview happen before lines are loaded. Imported quantities and prices become invoice line values; an imported percentage or fixed discount becomes the invoice's line discount amount. A trailing row with a blank item code or name receives the first imported item. Complete rows stay in place. The Invoice Items grid's copy and multi-cell paste shortcuts are disabled. Accounting Entries are unaffected.

Regression: `packages/src/products/books/data/sales/sales-invoice/SalesInvoiceImportData.test.ts`.

# Sales Invoice

## Accounting entry accounts

`createSalesInvoiceAccountingEntries` (`packages/src/products/books/data/sales/sales-invoice/SalesInvoiceFactories.ts`) builds the standard entries. `createSalesInvoiceAccountContext` resolves their accounts from configured setup:

| Entry | Source | Fallback |
|---|---|---|
| Accounts Receivable - Trade | Title match in the posting-account lookup | — |
| Output VAT | Tax Maintenance default account (`output-sales`) | Posting account titled `Output VAT` |
| Creditable Withholding Tax | Tax Maintenance default account (`sales-cwt`) | Title match |
| Sales | Item primary category effective Sales account | Posting `VAT Sales` for VATable lines; otherwise blank |
| Sales Discount | The line's Discounts account (`discountMaintenanceId`, copied from the SO line) | Blank, for the user to pick |

- Lines with different Sales or Discount accounts produce one entry per account (`sales:<code>`, `sales-discount:<code>`). The largest entry absorbs rounding, so the entries stay balanced.
- A code already on the same entry, picked by the user or resolved earlier, is kept. Configured accounts fill only blank codes.
- Entries refresh when the configured data loads, unless the form is in view mode or the invoice is Approved, Posted, Closed, or Cancelled.
- The titles `Output Tax`, `Sales`, and `Sales Discount` are not posting accounts in the default Chart of Accounts. That is why codes were blank before this rule (2026-11-19).

Regression: none automated for the factories. `SalesInvoiceFactories.test.ts` was removed with the other frontend `*.test.ts` files on 2026-11-23; `packages/src/products/books/validations/sales/sales-invoice/SalesInvoiceValidation.test.ts` (`npx tsx --test <file>`) covers the save validations.

## Payment terms

- Default (2026-11-23): first linked Delivery Receipt terms, else the customer master terms (`Party.termName`). Only an active term is used; otherwise Terms stays blank. Sales Orders have no terms, so the SO is covered through the DR.
- Picking a customer with no linked DR sets Terms and recalculates Due Date (SI Date + terms). Copy from DR uses the first DR terms, falling back to the customer terms. A party created from the drawer passes its terms through `applyCustomerDefaultTerms`.
- Resolver: `resolveSalesInvoiceDefaultTerms` in `packages/src/products/books/data/sales/sales-invoice/SalesInvoiceFactories.ts`.
- Authorized edit: the Terms field is read-only unless Module Settings > Sales Invoice > "Allow payment terms override" (`allowTermsOverride`, default off) is on. `useSalesInvoiceActionForm` exposes `canEditTerms`.
- The backend enforces the same rule on save and stores `sales_invoices.terms_snapshot` plus `term_id`. Blank terms and terms already saved on the invoice stay accepted, so older records can still be saved.

## Due date

- Rule (2026-11-23): Due Date = SI Date + payment terms. Example: 17 Nov 2026 + 120 Days = 17 Mar 2027. Month and Year terms clamp to the month end.
- Frontend: `calculateSalesInvoiceDueDate` recalculates on SI Date, Terms, customer and DR copy. The Due Date field is read-only while Terms is set (helper text "SI Date + terms") and editable only when Terms is blank.
- Backend: `SalesInvoiceService.resolveHeaderReferences` recomputes `due_date` from `invoiceDate` and the matched term with `calculateTermDueDate` (`gr8bookslite-backend` `src/books/financial-setup/payment-terms/terms-due-date.util.ts`). Without a matched term it keeps the submitted due date.
- Tests: backend `sales-invoice.service.spec.ts` and `terms-due-date.util.spec.ts`.

## DR Qty / Unserved DR Qty

- Added 2026-11-23. The Invoice Items grid shows read-only "DR Qty" (source DR line qty) and "Unserved DR Qty" (DR Qty minus qty on other SIs with status Posted or Closed; the API maps backend `Approved` to `Posted`). Lines not copied from a DR show "—".
- The invoice being edited is excluded, so its own lines do not reduce what it can take.
- Calc: `calculateSalesInvoiceReceiptLineBalances` / `sumInvoicedDeliveryReceiptLineQuantity` in `data/sales/sales-invoice/SalesInvoiceFactories.ts`. Copy from DR uses the same count. The hook exposes `receiptLineBalances`.
- Every save (drafts too) runs `validateSalesInvoiceReceiptQuantities` (`validations/sales/sales-invoice/SalesInvoiceValidation.ts`): "QTY for <item> exceeds the Unserved DR Qty (<n>)." The backend checks the same rule on every save.
- Tests: `SalesInvoiceValidation.test.ts`, backend `sales-invoice.service.spec.ts`.

## VAT

- 2026-11-23. Per line, `resolveSalesInvoiceLineVat` (`data/sales/sales-invoice/SalesInvoiceFactories.ts`) decides VAT:
  1. Company Non-VAT (Module Settings > Sales Invoice > VAT registration) means no VAT.
  2. Customer Output VAT (`defaultSalesOutputVatTaxSourceKey`) VAT Exempt / Zero Rated overrides the item.
  3. Item VAT Type (Tax Maintenance id or name, via `resolveSalesInvoiceItemVatClass`) gives Exempt, Zero Rated or VATable at its percentage (fallback 12%).
  4. Lines copied from a DR keep the Sales Order line VAT type and inclusive flag.
- Inclusive: SO line flag, else customer Default Tax Treatment "Inclusive", else a legacy "… Inclusive" item VAT type, else VAT exclusive (the SI setting "Selling prices are VAT inclusive" was removed 2026-11-27; set the customer to Inclusive instead).
- `getSalesInvoiceItemAmounts` uses the line `vatRate` (older lines without one use 12%). The grid shows a read-only VAT Rate column. Changing the customer re-resolves VAT on lines not copied from a DR.
- The backend rejects VAT lines when the company is Non-VAT.
- Test: none automated (frontend factory test removed 2026-11-23).

## Accounting entries

- 2026-11-23. Auto-generated by `createSalesInvoiceAccountingEntries` (`data/sales/sales-invoice/SalesInvoiceFactories.ts`): Dr AR (net expected collection), Dr Sales Discount, Dr CWT receivable, Cr Output VAT, Cr Sales.
- AR account: the customer's Default Receivable Account, resolved by `resolveSalesInvoiceReceivableAccount`, else the single "Accounts Receivable - Trade" posting account. AR follows the customer when it changes; the hook builds the context per customer (`accountContextFor`).
- Sales account (2026-11-23, "Correct SI Journal Classification"): the item category's **effective** Sales account, including the account inherited by `INHERIT` subcategories. It comes from `fetchItemCategoryOptions` (the category list endpoint has no `effectiveAccountEntries`, which made every line fall back to "VAT Sales").
  - Example: ₱55,000 + ₱6,600 VAT − ₱1,100 CWT gives Dr AR 60,500 / Dr CWT 1,100 / Cr Output VAT 6,600 / Cr 4010200002 Sales - Computers & Accessories 55,000.
- Submitting (any non-draft save) runs `validateSalesInvoiceAccountEntries`: entries exist, every amount has an account code, debits equal credits. The backend runs the same check and writes the SI journal (`journal_entry_header` with `reference_type = 'SI'`). See `gr8bookslite-backend` `docs/modules/sales/sales-invoice-journal.md`.
- Test: `SalesInvoiceValidation.test.ts`.

## Numbering

- 2026-11-23. The SI No follows the configured SI series (Transaction Number Setup). AUTO: temporary `SI-TMP-…` until approval/posting issues the official number. MANUAL: the typed SI No is required and must be unique in the branch.
- Issued SIs are **voided with a reason** (list action "Void <SI No>", `SalesInvoiceVoidDialog.tsx`, `validateSalesInvoiceVoidReason`). Temporary drafts keep Cancel. A voided SI shows a "Voided Sales Invoice" banner with the reason. Numbers are never reused.
- "Number Register" (SI list header) opens `SalesInvoiceNumberRegisterDialog.tsx`: issued and voided numbers for the active branch, gaps flagged, Export CSV.
- Helpers: `isOfficialSalesInvoiceNumber` (`data/sales/sales-invoice/SalesInvoiceStatusData.ts`). Backend details: `gr8bookslite-backend` `docs/modules/sales/sales-invoice-numbering.md`.

## CWT and expected collection

- 2026-11-23. Applicable CWT rate per line (`resolveSalesInvoiceLineCwt`, `data/sales/sales-invoice/SalesInvoiceFactories.ts`): linked SO line `ewtRate`, else the customer's Default Sales CWT (`defaultSalesCwtTaxSourceKey` rate from the `sales-cwt` options), else none. Applied on item pick, Copy From DR and customer change (lines not from a DR); the CWT % stays editable.
- CWT = net of VAT × rate. Net Expected Collection = Total Invoice Amount − CWT; it is the Accounts Receivable debit. Totals panel: Total Invoice Amount, Less: CWT, Net Expected Collection. Grid adds an "Expected Collection" column.
- CWT is debited to the **receivable** account 1010104008 (asset). The backend seed and migration `20261123120000_cwt_receivable_account` repoint the `CREDITABLE_WITHHOLDING_TAX_ACCOUNT` role from 2010002001 (liability). The SI also falls back to the asset account if the configured one is a liability.
- Test: none automated (frontend factory test removed 2026-11-23).
- Labels (2026-11-23, "Rename EWT to CWT"): all user-visible withholding labels in SI, Cash Sales Invoice and Service Invoice say **CWT**. Internal field names stay `ewtAmount` / `ewtType` / `withEwt` (stored JSON keys).
- No double deduction:
  - SI AR is already net of CWT.
  - A Collection Receipt line that collects an SI with CWT (`invoiceCwtRecorded`, set from the copy source `invoiceCwtAmount` or the CR `invoiceCwtReferences`) shows "CWT recorded on SI" instead of a CWT code, and grosses up at 0%.
  - Posting such a CR line with a CWT code is rejected by `assertCollectionReceiptInvoiceBalance`.

## Line discounts

- 2026-11-23. Line fields: `discountMaintenanceId`, `discountValueType` ("Percentage" | "Fixed"; older lines count as Fixed), `discountRate` (%), `discount` (amount). Percentage computes the amount as gross × rate (capped at gross) in `getSalesInvoiceItemAmounts`; net, VAT, totals and accounting entries recompute from it.
- Grid columns: Discount (Discounts, Sales), Disc. Type, Disc. Rate %, Disc. Amount (`discountColumns` in `ui/sales/sales-invoice/entries/SalesInvoiceEntryColumns.tsx`).
- Controls (Module Settings > Sales Invoice): "Allow manual line discounts" (off means only the Discounts pick is editable, and DR-copied lines keep the SO discount read-only) and "Max line discount %" (0 = no limit). `validateSalesInvoiceDiscounts` runs on every save; the backend `assertDiscountsAllowed` checks the same. Lines unchanged from the saved invoice are accepted.
- Copy From DR keeps a percentage SO discount as Percentage with the same rate; a fixed one is prorated.
- Tests: `SalesInvoiceValidation.test.ts`, backend `sales-invoice.service.spec.ts`.

## Partial invoicing and reversals

- 2026-11-23. Several SIs may bill one DR; the backend keeps the sum per DR line within the delivered qty on every save, post and approval. Cancelling an SI releases its qty; "Reactivate" (Cancelled to Active) is rejected if that qty was invoiced elsewhere meanwhile. A DR cannot be reversed while a non-cancelled SI references it.
- Save and status-change errors now show the backend message (`getApiErrorMessage`) instead of a generic toast.
- Details: `gr8bookslite-backend` `docs/modules/sales/copy-from-remaining-balances.md`.

## Copy From DR

- 2026-11-23. `copyFromDeliveryReceipts` (`hooks/sales/sales-invoice/useSalesInvoice.ts`) copies from the first selected DR:
  - Customer: party code and name, bill-to, billing address (else ship-to), contact person, contact no., currency and exchange rate, project, res center, remarks, branch.
  - Terms: see Payment terms above.
  - Source references: DR No., SO No., SO Date, PO No., Reference No.
- Lines come from `createSalesInvoiceLineFromDeliveryReceipt` (`data/sales/sales-invoice/SalesInvoiceFactories.ts`): item, barcode, UOM, the remaining qty (see DR Qty / Unserved DR Qty), res center, `refNo` = DR No. and `sourceDeliveryReceiptLineId`.
- Pricing rules, in order:
  1. The linked SO line: price, discount prorated to the invoiced qty, VAT type/inclusive and CWT rate.
  2. The item master selling price and tax treatment (`getSalesInvoiceItemPricing`, also used when picking an item by hand).
  3. Price 0, for the user to fill in.
- Test: none automated (frontend factory test removed 2026-11-23).

## Layout

- 2026-11-23 (SI UI Adjustment), in `ui/sales/sales-invoice/action/SalesInvoiceFormPage.tsx`: 1 Billing Information, 2 Invoice Information, 3 Reference Information, 4 Shipment Information, 5 Line Details, 6 Sales Invoice Totals, 7 Journal Entries, 8 Adjustments (Credit/Debit Memos), 9 Attachments, Approval & Audit.
- Shipment (`SalesInvoiceShipmentPanel.tsx`) is read-only and comes from the linked DR(s): delivery date, ship-to address, vehicle type, driver, plate no. The SI stores no shipment fields.
- Remarks stays in Billing Information because `SalesDocumentSupportSections` has no remarks slot.

## Adjustments (Credit/Debit Memos)

- CM and DM have no Sales Invoice link column. `findSalesInvoiceMemoAdjustments` (`data/sales/sales-invoice/SalesInvoiceFactories.ts`) matches a memo when its Reference No (split on `,`/`;`) or any entry Ref No equals the SI No. Cancelled memos are ignored.
- Adjusted Balance = SI net amount − posted CMs + posted DMs. Draft and For Approval memos are listed but do not change the balance.
- "Create Credit Memo" / "Create Debit Memo" (shown on saved invoices when the user can create memos) open `/add?source=sales-invoice&siNo=<SI No>&partyCode=<customer>`. `useCreditMemoFormPage` / `useDebitMemoFormPage` set Reference No and select the customer once.
- Test: none automated (frontend factory test removed 2026-11-23).

## Receipts after the Sales Invoice: CR, OR, AR or PR (2026-12-07)

The sales flow is SQ > SO > DR > SI > receipt, and the receipt can be a Collection Receipt, Official Receipt, Acknowledgement Receipt or Provisional Receipt. OR, AR and PR collect the invoice the same way the CR does. They do not copy from the Sales Quotation directly.

- The SI workflow tracker's Receipts dropdown opens OR, AR and PR at `/add?source=sales-invoice&sourceId=<id>&sourceNo=<transNo>`. In add or edit mode, the item saves and submits the SI first, the same as the CR step (`continueToReceiptRef`). It then opens the receipt if the SI is Posted, or shows `showApprovalRequiredToast` (module `SI`) with the receipt as `returnTo`. In view mode, a Posted SI opens the receipt; any other status shows the approval toast.
- `useSalesInvoiceReceiptCopy` (`packages/src/products/books/hooks/cash-receipts/official-receipt/`) reads `GET /sales/sales-invoice/:id/receipt-balance`. It builds one copy record with the unpaid balance, the customer, the currency and the receivable account. Each receipt page applies that record once in add mode.
- The copied line keeps the SI number in `referenceNo`. `ReceiptWorkflowTracker` then shows SQ > SO > DR > SI > Receipts. In add mode it uses `sourceSalesInvoiceId` from the URL until Copy From fills `referenceNo`.
- CR, OR, AR and PR share one SI balance, which the backend enforces. Rules: `gr8bookslite-backend` `docs/modules/sales/sales-invoice-receipts.md`.
- Reference Information on OR, AR and PR lists the SI chain (Sales Quotation, Sales Order, Delivery Receipt(s), Sales Invoice) with dates and View links, the same as the Collection Receipt. It uses `useReceiptSalesInvoiceReferenceRows`, and the rows are built by `buildReceiptSalesInvoiceReferenceRows` (`packages/src/products/books/data/cash-receipts/official-receipt/ReceiptSalesInvoiceReferenceData.ts`). Other references keep the single-row fallback.
