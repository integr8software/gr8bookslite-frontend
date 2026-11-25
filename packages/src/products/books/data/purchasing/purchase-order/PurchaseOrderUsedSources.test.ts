import assert from "node:assert/strict";
import test from "node:test";
import { getPurchaseOrderUsedSourceNos } from "@gr8books/frontend/products/books/data/purchasing/purchase-order/PurchaseOrderData";
import type { PurchaseOrderRecord } from "@gr8books/frontend/products/books/types/purchasing/purchase-order/PurchaseOrderTypes";

function order(id: string, status: PurchaseOrderRecord["status"], prNo: string, linePrNos: string[] = [], canvassNos: string[] = []) {
  return {
    id,
    status,
    prNo,
    items: [...linePrNos.map((linePrNo) => ({ linePrNo, canvassNo: "" })), ...canvassNos.map((canvassNo) => ({ linePrNo: "", canvassNo }))],
  } as unknown as PurchaseOrderRecord;
}

test("PRs on an open or for-approval PO are used; cancelled POs free them", () => {
  const { usedPrNos, usedCanvassNos } = getPurchaseOrderUsedSourceNos([
    order("po-1", "For Approval", "PR000003"),
    order("po-2", "Draft", "", ["PR000005"], ["CV-0001"]),
    order("po-3", "Cancelled", "PR000004"),
  ]);

  assert.ok(usedPrNos.has("pr000003"));
  assert.ok(usedPrNos.has("pr000005"));
  assert.ok(!usedPrNos.has("pr000004"));
  assert.ok(usedCanvassNos.has("cv-0001"));
});

test("the PO being edited does not block its own PR, and comma-separated PR numbers are split", () => {
  const orders = [order("po-1", "For Approval", "PR000001, PR000002")];
  assert.equal(getPurchaseOrderUsedSourceNos(orders, "po-1").usedPrNos.size, 0);
  assert.deepEqual([...getPurchaseOrderUsedSourceNos(orders).usedPrNos], ["pr000001", "pr000002"]);
});
