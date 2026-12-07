import { z } from "zod";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import type {
	DeliveryReceiptFormValues,
	DeliveryReceiptLineEntry,
} from "@gr8books/frontend/products/books/types/inventory/delivery-receipt/DeliveryReceiptTypes";

export type DeliveryReceiptValidationResult = {
	message?: string;
	isValid: boolean;
};

export function validateDeliveryReceiptForm(
	values: DeliveryReceiptFormValues,
): DeliveryReceiptValidationResult {
	if (!values.vceCode.trim()) {
		return { isValid: false, message: "Enter the Party Code." };
	}

	if (!values.vceName.trim()) {
		return { isValid: false, message: "Select or enter the Party Name." };
	}

	if (!values.transactionNo.trim()) {
		return { isValid: false, message: "Enter the transaction number." };
	}

	if (!values.documentDate.trim()) {
		return { isValid: false, message: "Enter the document date." };
	}

	if (!values.deliveryDate.trim()) {
		return { isValid: false, message: "Enter the delivery date." };
	}

	if (!values.terms.trim()) {
		return { isValid: false, message: "Select delivery receipt terms." };
	}

	if (!values.lineEntries.some(deliveryReceiptEntryHasQuantity)) {
		return {
			isValid: false,
			message: "Add at least one delivery item with quantity.",
		};
	}

	return { isValid: true };
}

export const DeliveryReceiptReversalReasonSchema = z
	.string()
	.trim()
	.min(1, "Enter the reason for reversing this Delivery Receipt.")
	.max(500, "Reason must be 500 characters or fewer.");

/** Returns the error message, or null when the reversal reason is valid. */
export function validateDeliveryReceiptReversalReason(reason: string): string | null {
	const result = DeliveryReceiptReversalReasonSchema.safeParse(reason);
	return result.success ? null : (result.error.issues[0]?.message ?? "Enter a reason.");
}

const SalesOrderBalanceTolerance = 0.000001;

/**
 * Partial delivery is allowed, but the DR qty per SO line may not exceed the remaining SO qty
 * (SO line qty minus other non-cancelled DRs). Rows must already carry their sourceSalesOrderEntryId.
 */
export function validateDeliveryReceiptSalesOrderBalance(
	rows: Pick<DeliveryReceiptLineEntry, "itemCode" | "name" | "quantity" | "sourceSalesOrderEntryId">[],
	orderedQuantityByLineId: Record<string, number>,
	previouslyDeliveredQuantityByLineId: Record<string, number>,
): DeliveryReceiptValidationResult {
	const deliveredByLineId = new Map<string, { quantity: number; label: string }>();
	for (const row of rows) {
		const lineId = row.sourceSalesOrderEntryId;
		if (!lineId || orderedQuantityByLineId[lineId] === undefined) continue;
		const current = deliveredByLineId.get(lineId);
		deliveredByLineId.set(lineId, {
			quantity: (current?.quantity ?? 0) + parseMoneyNumberInput(row.quantity),
			label: current?.label || row.itemCode.trim() || row.name.trim() || "item",
		});
	}

	for (const [lineId, { quantity, label }] of deliveredByLineId) {
		const remaining = Math.max(Number(orderedQuantityByLineId[lineId]) - (previouslyDeliveredQuantityByLineId[lineId] ?? 0), 0);
		if (quantity > remaining + SalesOrderBalanceTolerance) {
			return {
				isValid: false,
				message: `DR qty for ${label} (${formatBalanceQuantity(quantity)}) exceeds the remaining Sales Order qty (${formatBalanceQuantity(remaining)}).`,
			};
		}
	}

	return { isValid: true };
}

/**
 * Multi-SO DR (2026-11-26): only the newest Sales Order on a DR may stay partial. Every older SO on the DR
 * must be fully delivered by other non-cancelled DRs plus this DR. Orders must be sorted oldest first and
 * rows must already carry their sourceSalesOrderEntryId. Same rule as the backend.
 */
export function validateDeliveryReceiptNewestSalesOrderPartial(
	rows: Pick<DeliveryReceiptLineEntry, "quantity" | "sourceSalesOrderEntryId">[],
	ordersOldestFirst: { transNo: string; items: { id: string; itemCode: string; quantity: number }[] }[],
	previouslyDeliveredQuantityByLineId: Record<string, number>,
): DeliveryReceiptValidationResult {
	if (ordersOldestFirst.length < 2) return { isValid: true };
	const currentByLineId = new Map<string, number>();
	for (const row of rows) {
		if (!row.sourceSalesOrderEntryId) continue;
		currentByLineId.set(row.sourceSalesOrderEntryId, (currentByLineId.get(row.sourceSalesOrderEntryId) ?? 0) + parseMoneyNumberInput(row.quantity));
	}
	const newest = ordersOldestFirst[ordersOldestFirst.length - 1];
	for (const order of ordersOldestFirst.slice(0, -1)) {
		const open = order.items.find(
			(item) =>
				Number(item.quantity) - (previouslyDeliveredQuantityByLineId[item.id] ?? 0) - (currentByLineId.get(item.id) ?? 0) > SalesOrderBalanceTolerance,
		);
		if (open) {
			return {
				isValid: false,
				message: `Deliver the full remaining qty of older Sales Order ${order.transNo} (${open.itemCode || "item"}). Only the newest Sales Order on this Delivery Receipt (${newest.transNo}) can be partial.`,
			};
		}
	}
	return { isValid: true };
}

function formatBalanceQuantity(value: number) {
	return (Math.round(value * 1e6) / 1e6).toLocaleString("en-US", { maximumFractionDigits: 6 });
}

function deliveryReceiptEntryHasQuantity(entry: DeliveryReceiptLineEntry) {
	return parseMoneyNumberInput(entry.quantity) > 0;
}
