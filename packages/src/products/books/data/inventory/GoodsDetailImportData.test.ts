import assert from "node:assert/strict";
import test from "node:test";
import type { ItemRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import { createBlankGoodsIssueLineEntry } from "@gr8books/frontend/products/books/data/inventory/goods-issue/GoodsIssueData";
import { createBlankGoodsReceiptLineEntry } from "@gr8books/frontend/products/books/data/inventory/goods-receipt/GoodsReceiptData";
import { goodsDetailImportColumns, mergeGoodsDetailRows, parseGoodsDetailRows, previewGoodsDetailRows, suggestGoodsDetailMapping, type GoodsDetailColumn } from "@gr8books/frontend/products/books/data/inventory/GoodsDetailImportData";

const paper = { id: "item-1", code: "SKU-1", name: "Paper", barcode: "123", category: "Goods", uom: "BOX", costPrice: 5, brand: "Brand A", model: "A", defaultLotNo: "LOT-1", responsibilityCenter: "CC-INV-001", status: "Active" } as ItemRecord;
const pen = { ...paper, id: "item-2", code: "SKU-2", name: "Pen", costPrice: 4 } as ItemRecord;
const issueGrid: GoodsDetailColumn[] = [
  { id: "itemCode", label: "Item Code *" }, { id: "barcode", label: "Barcode" }, { id: "itemName", label: "Item Name *" },
  { id: "issueQuantity", label: "GI QTY *" }, { id: "uom", label: "UOM *" }, { id: "unitCost", label: "Unit Cost" },
];
const receiptGrid: GoodsDetailColumn[] = [
  { id: "itemCode", label: "Item Code" }, { id: "itemName", label: "Item Name" }, { id: "itemCategory", label: "Item Category" },
  { id: "receivedQuantity", label: "Received QTY" }, { id: "unitCost", label: "Unit Cost" }, { id: "amount", label: "Amount" },
];

test("goods issue import matches a code and derives master fields and amount", () => {
  const fields = goodsDetailImportColumns(issueGrid);
  assert.deepEqual(fields.map((field) => field.id), ["itemName", "issueQuantity", "uom"]);
  const source = parseGoodsDetailRows("Item Cd,GI Qt,Unit\nSKU-1,2,BOX");
  const mapping = suggestGoodsDetailMapping(source[0], fields);
  assert.equal(mapping.itemName, 0);
  assert.equal(mapping.issueQuantity, 1);
  const preview = previewGoodsDetailRows(source, mapping, true, "issue", fields, [paper]);
  assert.equal(preview[0].error, "");
  assert.equal(preview[0].line?.itemCode, "SKU-1");
  assert.equal(preview[0].line?.barcode, "123");
  assert.equal(preview[0].line?.unitCost, "5.00");
  assert.equal(preview[0].line?.amount, "10.00");
  assert.equal(mergeGoodsDetailRows([createBlankGoodsIssueLineEntry()], [preview[0].line!]).length, 1);
});

test("goods receipt import previews catalog fields and requires confirmation for partial names", () => {
  const fields = goodsDetailImportColumns(receiptGrid);
  assert.deepEqual(fields.map((field) => field.id), ["itemName", "receivedQuantity"]);
  const source = parseGoodsDetailRows("Description,Recv Qty\nPap,3");
  const mapping = suggestGoodsDetailMapping(source[0], fields);
  const pending = previewGoodsDetailRows(source, mapping, true, "receipt", fields, [paper, pen]);
  assert.equal(pending[0].error, "Confirm an item match.");
  assert.equal(pending[0].line, undefined);
  const confirmed = previewGoodsDetailRows(source, mapping, true, "receipt", fields, [paper, pen], { 2: paper.id });
  assert.equal(confirmed[0].line?.itemCategory, "Goods");
  assert.equal(confirmed[0].line?.amount, "15.00");
  assert.equal(mergeGoodsDetailRows([createBlankGoodsReceiptLineEntry({ itemCode: "existing" })], [confirmed[0].line!]).length, 2);
});

test("goods import rejects inactive items and invalid quantities", () => {
  const fields = goodsDetailImportColumns(receiptGrid);
  const source = parseGoodsDetailRows("Item Name,Received Qty\nSKU-1,-2");
  const mapping = suggestGoodsDetailMapping(source[0], fields);
  assert.match(previewGoodsDetailRows(source, mapping, true, "receipt", fields, [paper])[0].error, /receivedQuantity/);
  assert.equal(previewGoodsDetailRows(source, mapping, true, "receipt", fields, [{ ...paper, status: "Inactive" }])[0].error, "No matching active item.");
});
