import assert from "node:assert/strict";
import test from "node:test";
import { createBlankDeliveryReceiptLineEntry } from "@gr8books/frontend/products/books/data/inventory/delivery-receipt/DeliveryReceiptData";
import { createReceivingReportLine } from "@gr8books/frontend/products/books/data/inventory/receiving-report/ReceivingReportData";
import { inventoryImportFields, mergeImportedDeliveryReceiptLines, mergeImportedReceivingReportLines, previewInventoryImportRows, suggestInventoryImportMapping } from "@gr8books/frontend/products/books/data/inventory/InventoryReceiptImportData";
import type { ItemRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";

const item = { id: "item-1", code: "A-1", name: "Item A", uom: "PC", barcode: "123", description: "Item A detail", category: "Stock", defaultWarehouse: "Main", responsibilityCenter: "RC", taxTreatment: "VAT Exclusive" } as ItemRecord;

test("delivery import maps SO Qty and DR Qty without Qty or Unit Price", () => {
  const headers = ["Item Code", "SO Qty", "DR Qty"];
  const mapping = suggestInventoryImportMapping(headers, "delivery");
  assert.deepEqual(inventoryImportFields("delivery").map((field) => field.label), ["Item Name", "UOM", "SO Qty", "DR Qty"]);
  assert.equal(mapping.sourceQty, 1);
  assert.equal(mapping.receiptQty, 2);
  assert.equal(mapping.unitCost, -1);
  const preview = previewInventoryImportRows([headers, ["A-1", "10", "4"]], mapping, true, "delivery", [item], {}, []);
  assert.equal(preview[0].error, "");
  const rows = mergeImportedDeliveryReceiptLines([createBlankDeliveryReceiptLineEntry()], [preview[0].line!], "Branch A");
  assert.equal(rows.length, 1);
  assert.equal(rows[0].salesOrderQuantity, "10");
  assert.equal(rows[0].quantity, "4");
  assert.equal(rows[0].warehouse, "Branch A");
});

test("receiving import maps PO Qty, RR Qty and UC to amounts", () => {
  const headers = ["Item Name", "PO Qty", "RR Qty", "UC"];
  const mapping = suggestInventoryImportMapping(headers, "receiving");
  assert.deepEqual(inventoryImportFields("receiving").map((field) => field.label), ["Item Name", "UOM", "PO Qty", "RR Qty", "UC / Unit Cost"]);
  assert.equal(mapping.unitCost, 3);
  const preview = previewInventoryImportRows([headers, ["Item A", "12", "3", "50"]], mapping, true, "receiving", [item], {}, []);
  assert.equal(preview[0].error, "");
  const rows = mergeImportedReceivingReportLines([createReceivingReportLine()], [preview[0].line!], "Main");
  assert.equal(rows.length, 1);
  assert.equal(rows[0].poQty, "12.00");
  assert.equal(rows[0].rrQty, "3.00");
  assert.equal(rows[0].cost, "50.00");
  assert.equal(rows[0].grossAmount, "150.00");
  assert.equal(rows[0].vatAmount, "18.00");
  assert.equal(rows[0].netAmount, "168.00");
});
