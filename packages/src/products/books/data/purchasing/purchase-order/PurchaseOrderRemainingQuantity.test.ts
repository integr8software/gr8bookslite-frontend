import assert from "node:assert/strict";
import test from "node:test";
import {
  getPurchaseRequestLineRemainingQuantity,
  getPurchaseRequestOrderedQuantities,
} from "@gr8books/frontend/products/books/data/purchasing/purchase-order/PurchaseOrderData";
import type { PurchaseOrderRecord } from "@gr8books/frontend/products/books/types/purchasing/purchase-order/PurchaseOrderTypes";

function order(id: string, status: PurchaseOrderRecord["status"], lines: Array<[string, number]>) {
  return {
    id,
    status,
    items: lines.map(([purchaseRequestEntryId, quantity]) => ({ purchaseRequestEntryId, quantity })),
  } as unknown as PurchaseOrderRecord;
}

test("a PR line ordered 3 of 5 leaves 2 for another PO", () => {
  const ordered = getPurchaseRequestOrderedQuantities([order("po-1", "For Approval", [["pr-line-1", 3]])]);

  assert.equal(getPurchaseRequestLineRemainingQuantity({ id: "pr-line-1", quantity: 5 }, ordered), 2);
});

test("only For Approval and Closed POs reserve quantity; the edited PO is excluded", () => {
  const orders = [
    order("po-1", "Closed", [["pr-line-1", 2]]),
    order("po-2", "Draft", [["pr-line-1", 1]]),
    order("po-3", "Cancelled", [["pr-line-1", 1]]),
    order("po-4", "For Approval", [["pr-line-1", 2]]),
  ];

  assert.equal(getPurchaseRequestLineRemainingQuantity({ id: "pr-line-1", quantity: 5 }, getPurchaseRequestOrderedQuantities(orders)), 1);
  assert.equal(getPurchaseRequestLineRemainingQuantity({ id: "pr-line-1", quantity: 5 }, getPurchaseRequestOrderedQuantities(orders, "po-4")), 3);
});

test("a fully ordered PR line has no remaining quantity", () => {
  const ordered = getPurchaseRequestOrderedQuantities([order("po-1", "Closed", [["pr-line-1", 5]])]);

  assert.equal(getPurchaseRequestLineRemainingQuantity({ id: "pr-line-1", quantity: 5 }, ordered), 0);
});
