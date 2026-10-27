import { purchaseOrderControllerFindAllV1 } from "@gr8books/frontend/shared/generated/api/purchase-order/purchase-order";
import { normalizeReference } from "@gr8books/frontend/shared/utils/reference.util";

export async function fetchReferencedPurchaseOrder(poReference: string) {
  const referenceNo = poReference.slice(poReference.indexOf(":") + 1).trim();
  const response = await purchaseOrderControllerFindAllV1({ search: referenceNo, page: 1, limit: 100 });
  const reference = normalizeReference(poReference);
  return response.purchaseOrders.find((order) => normalizeReference(order.transNo) === reference) ?? null;
}
