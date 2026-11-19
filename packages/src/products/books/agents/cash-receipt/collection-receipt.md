# Collection Receipt

## Workflow tracker

- The tracker shows the source chain before the receipt step:
  - Sales: `Sales Quotation → Sales Order → Delivery Receipt → Sales Invoice → Receipts`
  - Services: `Service Quotation → Service Invoice → Receipts`
- `ReceiptWorkflowTracker` (`packages/src/products/books/ui/cash-receipt/shared/ReceiptWorkflowTracker.tsx`) builds the chain from a reference number.
- The reference comes from `resolveReceiptWorkflowReferenceNo` (`packages/src/products/books/data/cash-receipt/collection-receipt/CollectionReceiptData.ts`). It uses, in order:
  1. the saved `referenceNo`
  2. the source record opened from the URL (`source`, `sourceId`)
  3. the URL `sourceNo`
- Opening a CR from a source record applies that source, even when a local draft was restored, as long as the draft has no reference yet. A restored draft that is already linked is not overwritten (2026-11-19).

Regression: `packages/src/products/books/data/cash-receipt/collection-receipt/CollectionReceiptData.test.ts` (`npx tsx --test <file>`).
