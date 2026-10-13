# Sales Order Module

## Scope

The Sales Order module is available at `/sales/sales-order`. It follows the Sales Quotation header, party fields, item-entry grid, totals, and printable-document conventions so users can create a sales order manually or from an approved quotation.

## Routes

- `/sales/sales-order`: Sales Order landing page
- `/sales/sales-order/add`: create a Sales Order
- `/sales/sales-order/edit/[recordId]`: edit a Sales Order
- `/sales/sales-order/view/[recordId]`: view a Sales Order

## Copy From Sales Quotation

- The add and edit pages display a **Copy From** button. Its menu contains **Sales Quotation**.
- The picker lists only Sales Quotations whose status is `Open` or `Approved`.
- Selecting a quotation copies its party, header, item lines, totals inputs, and remarks to the Sales Order.
- The source quotation number is shown in the read-only **Reference No** field above the Sales Order details.
- The Sales Order keeps its own transaction number; copying a quotation never changes the Sales Quotation record.

## Persistence And Approvals

Sales Orders are persisted in the backend `sales_orders` table and loaded through the Sales Order API with company-scoped query caching. The backend owns branch validation, temporary numbering from the `SO` transaction-number setup, and approval status. Approval promotes the temporary number using the official SO sequence. Delivery Receipt reads approved Sales Orders from the same API rather than browser record storage.

The Sales Order stores its form and item lines as JSON in `form_values`; the table owns the company, branch, transaction number, status, and audit timestamps. The quotation reference remains part of the saved form payload.
