import { goodsIssueEntryIsComplete } from "@gr8books/frontend/products/books/data/inventory/goods-issue/GoodsIssueData";
import type { GoodsIssueFormValues } from "@gr8books/frontend/products/books/types/inventory/goods-issue/GoodsIssueTypes";

export type GoodsIssueValidationResult = {
	message?: string;
	isValid: boolean;
};

/**
 * @param salesDocumentNumbers Existing Delivery Receipt and Sales Order numbers. Sales deliveries are
 * recorded on the DR, so a Goods Issue may not reference them (no double deduction once stock is tracked).
 */
export function validateGoodsIssueForm(
	values: GoodsIssueFormValues,
	salesDocumentNumbers: readonly string[] = [],
): GoodsIssueValidationResult {
	const salesReference = findSalesDocumentReference(values, salesDocumentNumbers);
	if (salesReference) {
		return {
			isValid: false,
			message: `${salesReference} is a Sales Order/Delivery Receipt. Sales deliveries are recorded on the Delivery Receipt; do not issue them again in Goods Issue.`,
		};
	}

	if (!values.transactionType.trim()) {
		return { isValid: false, message: "Select the goods issue type." };
	}

	if (!values.sourceWarehouse.trim()) {
		return { isValid: false, message: "Select the source warehouse." };
	}

	if (!values.vceCode.trim()) {
		return { isValid: false, message: "Enter the Party Code." };
	}

	if (!values.vceName.trim()) {
		return { isValid: false, message: "Select or enter the Party Name." };
	}

	if (!values.transactionNo.trim()) {
		return { isValid: false, message: "Enter the GI number." };
	}

	if (!values.documentDate.trim()) {
		return { isValid: false, message: "Enter the document date." };
	}

	if (!values.lineEntries.some(goodsIssueEntryIsComplete)) {
		return {
			isValid: false,
			message: "Add at least one item with issue quantity.",
		};
	}

	return { isValid: true };
}

function findSalesDocumentReference(values: GoodsIssueFormValues, salesDocumentNumbers: readonly string[]) {
	const salesNumbers = new Set(salesDocumentNumbers.map((value) => value.trim().toLowerCase()).filter(Boolean));
	if (salesNumbers.size === 0) return null;
	const references = [values.mrNo, values.rrNo, values.icNo, values.joNo, ...values.lineEntries.map((entry) => entry.referenceNo)];
	return references.map((value) => (value ?? "").trim()).find((value) => value && salesNumbers.has(value.toLowerCase())) ?? null;
}
