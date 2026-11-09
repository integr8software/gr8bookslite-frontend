import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import type { DeliveryReceiptLineEntry, DeliveryReceiptRecord } from "@gr8books/frontend/products/books/types/inventory/delivery-receipt/DeliveryReceiptTypes";
import type { SalesOrderRecord } from "@gr8books/frontend/products/books/types/sales/sales-order/SalesOrderTypes";

export function findSalesOrderLineForDelivery(
  deliveryLine: Pick<DeliveryReceiptLineEntry, "sourceSalesOrderEntryId" | "itemCode" | "name" | "uom">,
  orderLines: SalesOrderRecord["items"],
  usedFallbackLineIds: Set<string>,
) {
  const directMatch = orderLines.find((line) => line.id === deliveryLine.sourceSalesOrderEntryId);
  if (directMatch) return directMatch;

  const itemCode = deliveryLine.itemCode.trim().toLowerCase();
  const itemName = deliveryLine.name.trim().toLowerCase();
  const uom = deliveryLine.uom.trim().toLowerCase();
  if (!itemCode && !itemName) return undefined;

  const match = orderLines.find((line) => {
    if (usedFallbackLineIds.has(line.id)) return false;
    const sameCode = itemCode && line.itemCode.trim().toLowerCase() === itemCode;
    const sameName = itemName && line.itemName.trim().toLowerCase() === itemName;
    return Boolean((sameCode || sameName) && (!uom || line.uom.trim().toLowerCase() === uom));
  });
  if (match) usedFallbackLineIds.add(match.id);
  return match;
}

export function getPostedDeliveryQuantities(
  order: SalesOrderRecord,
  receipts: DeliveryReceiptRecord[],
  excludeReceiptId?: string,
) {
  const delivered: Record<string, number> = {};
  for (const receipt of receipts) {
    if (
      receipt.id === excludeReceiptId ||
      receipt.status !== "Posted" ||
      (receipt.formValues?.soNo || receipt.referenceNo) !== order.transNo
    ) continue;

    const usedFallbackLineIds = new Set<string>();
    for (const line of receipt.formValues?.lineEntries ?? []) {
      const orderLine = findSalesOrderLineForDelivery(line, order.items, usedFallbackLineIds);
      if (!orderLine) continue;
      delivered[orderLine.id] = (delivered[orderLine.id] ?? 0) + parseMoneyNumberInput(line.quantity);
    }
  }
  return delivered;
}

export function getRemainingSalesOrderQuantities(
  order: SalesOrderRecord,
  receipts: DeliveryReceiptRecord[],
  excludeReceiptId?: string,
) {
  const delivered = getPostedDeliveryQuantities(order, receipts, excludeReceiptId);
  return Object.fromEntries(order.items.map((item) => [item.id, Math.max(item.quantity - (delivered[item.id] ?? 0), 0)]));
}
