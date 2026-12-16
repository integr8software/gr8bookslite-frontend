# Collection Receipt

## Workflow tracker

- The tracker shows the source chain before the receipt step:
  - Sales: `Sales Quotation → Sales Order → Delivery Receipt → Sales Invoice → Receipts`
  - Services: `Service Quotation → Service Invoice → Receipts`
- `ReceiptWorkflowTracker` (`packages/src/products/books/ui/cash-receipts/official-receipt/ReceiptWorkflowTracker.tsx`) builds the chain from a reference number.
- The reference comes from `resolveReceiptWorkflowReferenceNo` (`packages/src/products/books/data/cash-receipts/collection-receipt/CollectionReceiptData.ts`). It uses, in order:
  1. the saved `referenceNo`
  2. the source record opened from the URL (`source`, `sourceId`)
  3. the URL `sourceNo`
- Opening a CR from a source record applies that source, even when a local draft was restored, as long as the draft has no reference yet. A restored draft that is already linked is not overwritten (2026-11-19).

Regression: none automated. `CollectionReceiptData.test.ts` was removed with the other frontend `*.test.ts` files on 2026-11-23.

## Copy From Billing Invoice (2026-11-27)

- The `billing-invoice` source lists only Posted Billing Invoices, with the unpaid balance (gross minus posted Collection Receipt details that reference the BI number).
- The backend returns the BI receivable account. `fetchCollectionReceiptCopyFromCandidates` (`packages/src/products/books/services/cash-receipts/collection-receipt/CollectionReceiptApi.ts`) treats `billing-invoice` like `sales-invoice` and `service-invoice`: the line gets the AR account as collection type, plus the BI currency and exchange rate.
- Backend rules: `gr8bookslite-backend` `docs/modules/sales/billing-invoice-collection.md`.

## Billing Invoice workflow tracker (2026-11-27)

- `BillingInvoiceFormPage` shows `Billing Invoice → Receipts`, like the Sales Invoice tracker. The Receipts dropdown lists linked CRs (any CR whose line or header `referenceNo` has the BI number, cancelled excluded), "Create Collection Receipt", and plain `/add` links for Official, Acknowledgement and Provisional Receipt (no BI prefill there); helpers are in `packages/src/products/books/data/sales/billing-invoice/BillingInvoiceCollectionData.ts`.
- "Create Collection Receipt": opens an unfinished linked CR (Draft or For Approval) first. On a Posted BI, opens the latest CR when fully collected, else `/books/.../collection-receipt/add?source=billing-invoice&sourceNo=&sourceId=`. A Pending (For Approval) BI shows the approval toast (`moduleCode: "BI"`); other statuses show a "post first" toast.
- The CR page loads that one BI through `sourceId` and links the Copied From row to the BI view page.

## Billing Invoice API fix (2026-11-27)

- `BillingInvoiceApi.ts` called the Billing (`/sales/billing`, module B) endpoints, so BI-page records were saved in `billings` with B numbering. It now calls `/sales/billing-invoice` and sends journal rows with `referenceType: "BI"`. Records saved before this fix stay in Billing and no longer show in the BI list (no migration).
- New BI numbers come from `GET /sales/billing-invoice/transaction-number` (BI transaction number setup). The hardcoded `BI-2026-0004` default is gone. BI No is editable only when the setup input mode is MANUAL.

## Billing Invoice accounting entries (2026-11-27)

- `createBillingInvoiceAccountingEntries` (`packages/src/products/books/data/sales/billing-invoice/BillingInvoiceData.ts`) builds Dr receivable, Dr sales discount, Cr output VAT, Cr revenue (split per revenue account) from the lines, and leaves out rows with no amount. The mock codes `AR-TRADE`, `SALES-DISC`, `VAT-OUT`, `SRV-FEE` and the unused mock option lists and localStorage helpers were removed.
- Accounts come from `useBillingInvoiceAccountContext` (customer default receivable, Tax Maintenance output VAT, Sales Discount, Services revenue by line description, else Service Revenue or Service Fees). A row keeps a user-picked account when master data resolves none.
- `validateBillingInvoiceForm` blocks a journal row without a chart account and an unbalanced journal. The payload no longer falls back to `AR-TRADE` for the receivable account.
- Billing Invoice lines are always VAT inclusive (2026-11-27): new lines default `vatInclusive: "True"`, every line edit forces it, and the VAT Inc cell is read-only (`BillingInvoiceServiceDetailColumns.tsx`). Saved lines keep their stored flag until edited.
- Billing Invoice party autofill (2026-11-27): choosing a Party Name (or creating one in the drawer) fills Address (party Billing address, else Default/primary, via `resolveDeliveryReceiptPartyAddresses`), Contact Person and Contact No. from Parties (`createBillingInvoicePartyDetails` in `BillingInvoiceData.ts`). Changing or clearing the party replaces these fields; they stay editable.
- Billing Invoice approval (2026-11-27): Save sends `submitForApproval: true` (BI becomes Pending / For Approval and appears in Approval Management); Save as Draft keeps Draft. See `gr8bookslite-backend` `docs/modules/sales/billing-invoice-collection.md`.

## Fund and Count Sheet links (2026-11-28)

Fund Return (OR/AR/CR) and Count Sheet Settlement (OR/AR/CR/JV) reuse the existing Copy From dialogs. Preserve fund/Count Sheet IDs through draft, save, reload and edit; do not infer them from reference text. Fund and Count Sheet sources cannot be mixed with other transaction sources. Copy amounts account for live linked documents and are revalidated by the backend under the fund lock. Posting and cancellation refresh the fund and Count Sheet caches. See `packages/src/products/books/agents/financial-setup/funds/README.md`.

## Print Preview from Customized Reports (2026-12-16)

OR, CR, AR and Provisional Receipt Print Preview and Generate PDF render the branch's Customized Reports layout (module codes `OR`, `CR`, `AR`, `PVR`), falling back to the default receipt layout when none is saved. Shared pieces: `packages/src/products/books/ui/cash-receipts/shared/ReceiptCustomizedReportPreview.tsx` and the binding mapper `packages/src/products/books/data/cash-receipts/shared/ReceiptCustomizedReportData.ts`. Each module's `*ReportPreview.tsx` only passes its totals, module code and report id. The pdfMake `*ReceiptPdf.ts` files remain for the Approval Management preview. Customer address, TIN and business style are not in the receipt form values, so those bindings are blank.
