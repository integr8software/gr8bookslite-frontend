# Delivery Receipt (frontend)

## Accounting-Only DR layout (decision 2026-11-20)

For the current release, the Delivery Receipt is accounting-only. Warehouse and inventory controls are excluded.
This is a business decision, not a gap. Do not add them back without a ticket.

Section order in `packages/src/products/books/ui/inventory/delivery-receipt/action/DeliveryReceiptPage.tsx`:

1. Customer & Billing Information (`DeliveryReceiptCustomerFields`)
2. Document Information (`DeliveryReceiptDocumentFields`): DR No, Pick List No, DR Date, Status, Terms, Due Date, Responsibility Center
3. Delivery & Truck Information (`DeliveryReceiptDeliveryFields`): Delivery Date, Vehicle Type, Driver, Plate No, Ship-to Address
4. References (`ModuleReferenceTable`)
5. Delivery Details (lines grid, `DeliveryReceiptEntrySection`)
6. Delivery Quantity Totals (`TransactionTotalsSummary`)
7. Remarks & Attachments (`DeliveryReceiptRemarksFields`)
8. Approval & Audit (`ModuleApprovalAuditPanel`)

Excluded from the UI:
- The header Warehouse field.
- The Warehouse, Stock Qty and Bin No line columns.
- The warehouse inventory stock fetch.

Kept:
- Delivery quantity controls: SO Qty, DR Qty, current and projected remaining qty, and `validateDeliveryReceiptSalesOrderBalance`.
- Vehicle Type with the Add Vehicle Type drawer.
- Ship-to Address.
- The SI action (tracker SI step, and save-then-continue to Sales Invoice).
- The Lot/Serial/Expiry conditional tracking columns. They are traceability, not stock.

Data compatibility:
- `branch`, `warehouse` and `stockQuantity` stay in the form types and defaults.
- Old DRs keep their saved warehouse.
- The print preview and PDF still show the Warehouse column. It is blank for new DRs.
