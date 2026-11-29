# Collection Receipt

## Workflow tracker

- The tracker shows the source chain before the receipt step:
  - Sales: `Sales Quotation → Sales Order → Delivery Receipt → Sales Invoice → Receipts`
  - Services: `Service Quotation → Service Invoice → Receipts`
- `ReceiptWorkflowTracker` (`packages/src/products/books/ui/cash-receipt/official-receipt/ReceiptWorkflowTracker.tsx`) builds the chain from a reference number.
- The reference comes from `resolveReceiptWorkflowReferenceNo` (`packages/src/products/books/data/cash-receipt/collection-receipt/CollectionReceiptData.ts`). It uses, in order:
  1. the saved `referenceNo`
  2. the source record opened from the URL (`source`, `sourceId`)
  3. the URL `sourceNo`
- Opening a CR from a source record applies that source, even when a local draft was restored, as long as the draft has no reference yet. A restored draft that is already linked is not overwritten (2026-11-19).

Regression: none automated. `CollectionReceiptData.test.ts` was removed with the other frontend `*.test.ts` files on 2026-11-23.

## Fund and Count Sheet links (2026-11-28)

Fund Return (OR/AR/CR) and Count Sheet Settlement (OR/AR/CR/JV) reuse the existing Copy From dialogs. Preserve fund/Count Sheet IDs through draft, save, reload and edit; do not infer them from reference text. Fund and Count Sheet sources cannot be mixed with other transaction sources. Copy amounts account for live linked documents and are revalidated by the backend under the fund lock. Posting and cancellation refresh the fund and Count Sheet caches. See `packages/src/products/books/agents/financial-maintenance/fund-maintenance/README.md`.
