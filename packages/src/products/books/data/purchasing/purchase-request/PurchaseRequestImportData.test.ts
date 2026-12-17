import assert from "node:assert/strict";
import test from "node:test";
import { emptyPurchaseRequestItem } from "@gr8books/frontend/products/books/data/purchasing/purchase-request/PurchaseRequestData";
import { mergePurchaseRequestImportedItems, parsePurchaseRequestImportRows, previewPurchaseRequestImportRows, suggestPurchaseRequestImportMapping } from "@gr8books/frontend/products/books/data/purchasing/purchase-request/PurchaseRequestImportData";
import type { ItemRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";

test("purchase request upload maps headers and matches catalog items before import", () => {
  const rows = parsePurchaseRequestImportRows('Item Code,Qty,Unit Cost\nSKU-1,2,12.50');
  const mapping = suggestPurchaseRequestImportMapping(rows[0]);
  const item = { id: "item-1", code: "SKU-1", name: "Paper", barcode: "123", uom: "PC", responsibilityCenterId: "", responsibilityCenter: "" } as ItemRecord;
  const preview = previewPurchaseRequestImportRows(rows, mapping, true, "Goods", [item], [], [], undefined);
  assert.equal(preview[0].error, "");
  assert.equal(preview[0].item?.itemId, "item-1");
  assert.equal(preview[0].item?.quantity, 2);
  assert.equal(preview[0].item?.cost, 12.5);
  assert.equal(mergePurchaseRequestImportedItems([{ ...emptyPurchaseRequestItem }], [preview[0].item!]).length, 1);
});

test("purchase request upload blocks unmatched and invalid details", () => {
  const rows = parsePurchaseRequestImportRows('Description,Qty\nUnknown,0');
  const preview = previewPurchaseRequestImportRows(rows, suggestPurchaseRequestImportMapping(rows[0]), true, "Goods", [], [], [], undefined);
  assert.equal(preview[0].item, undefined);
  assert.ok(preview[0].error);
});

test("purchase request import uses catalog cost when price is omitted", () => {
  const rows = parsePurchaseRequestImportRows("Item Name,Qty,UOM\nPaper,2,BOX");
  const item = { id: "item-1", code: "SKU-1", name: "Paper", barcode: "", uom: "PC", costPrice: 8, responsibilityCenterId: "", responsibilityCenter: "" } as ItemRecord;
  const preview = previewPurchaseRequestImportRows(rows, suggestPurchaseRequestImportMapping(rows[0]), true, "Goods", [item], [], [], undefined);
  assert.equal(preview[0].item?.cost, 8);
  assert.equal(preview[0].item?.uom, "BOX");
});
