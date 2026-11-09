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

export function validateDeliveryReceiptRemainingQuantities(
	values: DeliveryReceiptFormValues,
	remainingByLineId: Record<string, number>,
): DeliveryReceiptValidationResult {
	const schema = z.object({
		lineEntries: z.array(z.object({
			itemCode: z.string(),
			name: z.string(),
			quantity: z.string(),
			sourceSalesOrderEntryId: z.string().optional(),
		})),
	}).superRefine(({ lineEntries }, context) => {
		const requestedByLineId = new Map<string, number>();
		for (const entry of lineEntries) {
			const lineId = entry.sourceSalesOrderEntryId;
			if (!lineId) continue;
			if (!(lineId in remainingByLineId)) {
				context.addIssue({ code: "custom", message: `${entry.itemCode || entry.name} is no longer on the Sales Order.` });
				continue;
			}
			const requested = (requestedByLineId.get(lineId) ?? 0) + parseMoneyNumberInput(entry.quantity);
			requestedByLineId.set(lineId, requested);
			if (requested > remainingByLineId[lineId] + 0.000001) {
				context.addIssue({ code: "custom", message: `${entry.itemCode || entry.name} exceeds the remaining Sales Order quantity.` });
			}
		}
	});
	const result = schema.safeParse(values);
	return result.success ? { isValid: true } : { isValid: false, message: result.error.issues[0]?.message };
}

function deliveryReceiptEntryHasQuantity(entry: DeliveryReceiptLineEntry) {
	return parseMoneyNumberInput(entry.quantity) > 0;
}
import { z } from "zod";
