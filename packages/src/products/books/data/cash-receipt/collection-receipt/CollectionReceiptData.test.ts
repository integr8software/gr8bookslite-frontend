import assert from "node:assert/strict";
import test from "node:test";
import {
  applyCopyFromRecordToCollectionReceiptForm,
  calculateCollectionReceiptTotalReceived,
  createCollectionReceiptFormValues,
  resolveReceiptWorkflowReferenceNo,
} from "@gr8books/frontend/products/books/data/cash-receipt/collection-receipt/CollectionReceiptData";

test("receipt workflow uses the saved reference first", () => {
  assert.equal(resolveReceiptWorkflowReferenceNo("SI000002", "SI000001", "SI000003"), "SI000002");
});

test("receipt workflow falls back to the linked source record when no reference is saved", () => {
  assert.equal(resolveReceiptWorkflowReferenceNo("  ", "SI000001", "SI000003"), "SI000001");
});

test("receipt workflow falls back to the URL source number when the source record is not loaded yet", () => {
  assert.equal(resolveReceiptWorkflowReferenceNo("", undefined, "SVI000001"), "SVI000001");
});

test("receipt workflow has no reference when nothing is linked", () => {
  assert.equal(resolveReceiptWorkflowReferenceNo("", null, null), "");
});

test("a line copied from a Sales Invoice that already deducted CWT does not withhold CWT again", () => {
  const record = {
    id: "sales-invoice-1",
    source: "Sales Invoice",
    sourceNo: "SI000001",
    documentDate: "2026-11-23",
    partyName: "Acme",
    amount: "1100.00",
    cwtCode: "WC158",
    cwtPercent: "2",
    invoiceCwtAmount: 20,
  };
  const values = applyCopyFromRecordToCollectionReceiptForm(createCollectionReceiptFormValues(), record);
  const line = values.lineEntries[0];
  assert.equal(line.invoiceCwtRecorded, true);
  assert.equal(line.cwtCode, "");
  assert.equal(line.cwtPercent, "0");
  // Total received stays the SI net receivable (1,100), not 1,100 less another 2%.
  assert.equal(calculateCollectionReceiptTotalReceived(line), 1100);
});
