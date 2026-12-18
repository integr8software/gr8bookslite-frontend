import assert from "node:assert/strict";
import test from "node:test";
import type { ItemRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import { createBlankPurchaseOrderItem } from "@gr8books/frontend/products/books/data/purchasing/purchase-order/PurchaseOrderData";
import { mergePurchaseOrderImportedItems, parsePurchaseOrderImportRows, previewPurchaseOrderImportRows, suggestPurchaseOrderImportMapping } from "@gr8books/frontend/products/books/data/purchasing/purchase-order/PurchaseOrderImportData";

const catalogItem = { id: "item-1", code: "SKU-1", name: "Paper", barcode: "123", uom: "PC", category: "Goods", brand: "Brand A", model: "A", responsibilityCenterId: "", responsibilityCenter: "", costPrice: 12, sellingPrice: 15, suggestedPrice: 0 } as ItemRecord;

test("purchase order import maps PO fields and recalculates detail amounts", () => {
  const source = parsePurchaseOrderImportRows("Item Code,PO Qty,Price,PR Qty,Discount Rate\nSKU-1,2,10,3,10");
  const mapping = suggestPurchaseOrderImportMapping(source[0]);
  const preview = previewPurchaseOrderImportRows(source, mapping, true, "Goods", "VAT Ex", [catalogItem], []);
  assert.equal(preview[0].error, "");
  assert.equal(preview[0].item?.itemId, "item-1");
  assert.equal(preview[0].item?.quantity, 2);
  assert.equal(preview[0].item?.prQuantity, 3);
  assert.equal(preview[0].item?.discountAmount, 2);
  assert.equal(mergePurchaseOrderImportedItems([createBlankPurchaseOrderItem()], [preview[0].item!]).length, 1);
});

test("purchase order import requires confirmation for partial matches", () => {
  const source = parsePurchaseOrderImportRows("Description,PO Qty\nPap,2");
  const mapping = suggestPurchaseOrderImportMapping(source[0]);
  const preview = previewPurchaseOrderImportRows(source, mapping, true, "Goods", "VAT Inc", [catalogItem], []);
  assert.equal(preview[0].item, undefined);
  assert.equal(preview[0].error, "Confirm an item or service match.");
});
