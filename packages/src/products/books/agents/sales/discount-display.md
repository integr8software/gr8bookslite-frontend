# Discount display across SQ, SO, DR, SI, and CR

Sales Quotation and Sales Order show calculated line discounts in the entries grid and totals summary. Sales Invoice shows its line discounts and summary discount. These values continue to use their existing calculations.

Delivery Receipt stores quantities rather than monetary discount values. When linked to a Sales Order with a discount, its totals section shows the full source SO discount as a read-only reference. This does not reduce delivery quantities or change accounting entries.

Collection Receipt shows its persisted `discountAmount` in the totals section when positive. Otherwise, when its referenced Sales Invoice is available, it shows that invoice's discount as a read-only reference. Reference rows are informational and do not change the receipt amount or journal entries. A loaded receipt retains its persisted discount value on save rather than replacing it with zero.
