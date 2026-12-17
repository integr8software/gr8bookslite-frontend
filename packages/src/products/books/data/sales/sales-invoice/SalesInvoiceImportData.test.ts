import assert from "node:assert/strict";
import test from "node:test";
import { emptySalesQuotationItem } from "@gr8books/frontend/products/books/data/sales/sales-quotation/SalesQuotationData";
import { createBlankSalesInvoiceLineItem } from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceFactories";
import { mergeSalesInvoiceImportedItems } from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceImportData";

test("invoice import replaces an incomplete trailing item and converts discount to an amount", () => {
  const existing = createBlankSalesInvoiceLineItem({ id: "existing", itemCode: "A", name: "Item A" });
  const blank = createBlankSalesInvoiceLineItem({ id: "blank" });
  const imported = { ...emptySalesQuotationItem, id: "imported", itemId: "item-b", itemCode: "B", itemName: "Item B", quantity: 2, itemPrice: 50, discountPercent: 10, discountValueType: "Percentage" as const };

  const result = mergeSalesInvoiceImportedItems([existing, blank], [imported], []);
  assert.equal(result.length, 2);
  assert.equal(result[0], existing);
  assert.equal(result[1].itemId, "item-b");
  assert.equal(result[1].quantity, "2.0000");
  assert.equal(result[1].price, "50.0000");
  assert.equal(result[1].discount, "10.00");
  assert.equal(result[1].amountDue, "90.00");
  assert.equal(mergeSalesInvoiceImportedItems([existing], [imported], []).length, 2);
});
