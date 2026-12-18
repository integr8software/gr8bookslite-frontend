# Sales Order Module

## Scope

The Sales Order module is available at `/sales/sales-order`. It follows the Sales Quotation header, party fields, item-entry grid, totals, and printable-document conventions so users can create a sales order manually or from an approved quotation.

## Routes

- `/sales/sales-order`: Sales Order landing page
- `/sales/sales-order/add`: create a Sales Order
- `/sales/sales-order/edit/[recordId]`: edit a Sales Order
- `/sales/sales-order/view/[recordId]`: view a Sales Order

## Copy From Sales Quotation

- An unlinked Sales Order displays a **Copy From** button. Its menu contains **Sales Quotation**.
- The picker lists approved Sales Quotations in the active branch.
- Selecting a quotation copies its party, header, item lines, totals inputs, and remarks to the Sales Order.
- A copied quotation allocates its remaining quantities to the Sales Order. The item grid shows SQ, SO, and delivered quantities. Linked orders can reduce quantities or remove undelivered lines.
- A later SO copy only includes quotation lines with quantity left. A later DR copy only includes SO quantities not yet in posted receipts; additional DRs are allowed for the same SO. A later SI copy only includes DR quantities not yet invoiced. CR Copy From shows the unpaid SI amount after posted collections.
- Copy From follows FIFO within the same branch and customer. It offers the earliest approved or posted source with an open quantity or balance; newer sources become available after the older one is completed. The backend checks this again at downstream approval or posting.
- The source quotation number is shown in the read-only **Reference No** field above the Sales Order details.
- The Sales Order keeps its own transaction number; copying a quotation never changes the Sales Quotation record.

## Persistence And Approvals

Sales Orders are persisted in the backend `sales_orders` table and loaded through the Sales Order API with company-scoped query caching. The backend owns branch validation, temporary numbering from the `SO` transaction-number setup, and approval status. Approval promotes the temporary number using the official SO sequence. Delivery Receipt reads approved Sales Orders from the same API rather than browser record storage.

The Sales Order stores its header form in `form_values` and item lines in `sales_order_entries`. The table owns the company, branch, transaction number, status, and audit timestamps. The quotation reference and source line IDs remain part of the saved form payload.

Active Sales discount types can be selected on editable item lines. Users with Discount Maintenance permissions can create or edit a type in the line's drawer when SO discount editing is allowed; saving refreshes the options and applies the saved type to that line without submitting the order or changing its source quotation.

## Item Import

Unlinked editable orders use the Sales Quotation item import dialog for pasted spreadsheet rows or CSV/TSV files. The dialog resolves items and optional Sales discounts before import. A trailing row with a blank item code or name receives the first imported item; complete rows stay in place. Quotation-linked orders cannot import additional lines because their quantities come from the source quotation. The item grid's copy and multi-cell paste shortcuts are disabled.
