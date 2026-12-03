import { compareSalesFlowSources } from "@gr8books/frontend/products/books/data/sales/SalesFlowFifo";
import type { DeliveryReceiptLineEntry } from "@gr8books/frontend/products/books/types/inventory/delivery-receipt/DeliveryReceiptTypes";
import type { SalesOrderRecord } from "@gr8books/frontend/products/books/types/sales/sales-order/SalesOrderTypes";

/**
 * Multi-SO DR (2026-11-26): one DR can deliver many Sales Orders of one customer.
 * - soNo lists every SO ("SO-1, SO-2"), oldest first.
 * - each line carries sourceSalesOrderId; the balance is kept per SO.
 * - only the newest SO on the DR may stay partial.
 * Same rules as the backend delivery-receipt-sales-order-balance.ts.
 */
export function splitDeliveryReceiptSalesOrderNos(value?: string | null) {
	return [
		...new Set(
			(value ?? "")
				.split(/[,;\r\n]+/)
				.map((reference) => reference.trim())
				.filter(Boolean),
		),
	];
}

export function joinDeliveryReceiptSalesOrderNos(orders: Pick<SalesOrderRecord, "transNo">[]) {
	return orders.map((order) => order.transNo).join(", ");
}

/** SOs named in a DR soNo, oldest first (FIFO: order date, then id). */
export function findDeliveryReceiptSalesOrders(soNo: string | null | undefined, salesOrders: SalesOrderRecord[]) {
	const numbers = splitDeliveryReceiptSalesOrderNos(soNo);
	return salesOrders.filter((order) => numbers.includes(order.transNo)).sort(compareSalesFlowSources);
}

/** The DR header SO: the newest SO on the DR, the only one allowed to stay partial. */
export function newestDeliveryReceiptSalesOrder(orders: SalesOrderRecord[]) {
	return [...orders].sort(compareSalesFlowSources).at(-1);
}

/**
 * SO a DR line delivers: its sourceSalesOrderId tag, else the SO that owns its sourceSalesOrderEntryId,
 * else the DR header SO (legacy single-SO DRs have untagged lines).
 */
export function resolveDeliveryLineSalesOrder(
	line: Pick<DeliveryReceiptLineEntry, "sourceSalesOrderId" | "sourceSalesOrderEntryId">,
	receiptOrders: SalesOrderRecord[],
) {
	if (line.sourceSalesOrderId) return receiptOrders.find((order) => order.id === line.sourceSalesOrderId);
	if (line.sourceSalesOrderEntryId) {
		const owner = receiptOrders.find((order) => order.items.some((item) => item.id === line.sourceSalesOrderEntryId));
		if (owner) return owner;
	}
	return newestDeliveryReceiptSalesOrder(receiptOrders);
}
