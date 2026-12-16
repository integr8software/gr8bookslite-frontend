import type { BillingInvoiceLineEntry } from "@gr8books/frontend/products/books/types/sales/billing-invoice/BillingInvoiceTypes";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";

type QuotationServiceLine = Pick<BillingInvoiceLineEntry, "amount" | "itemName" | "itemNo">;

export function quotationLineHasService(line: QuotationServiceLine) {
	return Boolean(line.itemName.trim() || line.itemNo.trim());
}

/** A line with a rate must name its service; without one it cannot be invoiced or posted to a revenue account. */
export function quotationLineIsMissingService(line: QuotationServiceLine) {
	return !quotationLineHasService(line) && parseMoneyNumberInput(line.amount) > 0;
}

/** Returns the message for priced lines without a service, or an empty string when every line is valid. */
export function getMissingQuotationServiceMessage(lines: QuotationServiceLine[]) {
	const lineNumbers = lines.flatMap((line, index) => (quotationLineIsMissingService(line) ? [index + 1] : []));
	return lineNumbers.length > 0 ? `Select a service for line ${lineNumbers.join(", ")}.` : "";
}
