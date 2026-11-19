import assert from "node:assert/strict";
import test from "node:test";
import { resolveReceiptWorkflowReferenceNo } from "@gr8books/frontend/products/books/data/cash-receipt/collection-receipt/CollectionReceiptData";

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
