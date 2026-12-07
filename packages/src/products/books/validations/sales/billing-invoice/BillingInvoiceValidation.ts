import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import type {
	BillingInvoiceFormValues,
	BillingInvoiceLineEntry,
} from "@gr8books/frontend/products/books/types/sales/billing-invoice/BillingInvoiceTypes";

export type BillingInvoiceValidationResult = {
	message?: string;
	isValid: boolean;
};

export function validateBillingInvoiceForm(
	values: BillingInvoiceFormValues,
): BillingInvoiceValidationResult {
	if (!values.code.trim()) {
		return { isValid: false, message: "Enter the customer code." };
	}

	if (!values.name.trim()) {
		return { isValid: false, message: "Select or enter a customer name." };
	}

	if (!values.transactionNo.trim()) {
		return { isValid: false, message: "Enter the transaction number." };
	}

	if (!values.documentDate.trim()) {
		return { isValid: false, message: "Enter the document date." };
	}

	if (!values.defaultAccount.trim()) {
		return { isValid: false, message: "Select a default debit account." };
	}

	if (!values.lineEntries.some(billingInvoiceEntryHasPostableAmount)) {
		return {
			isValid: false,
			message: "Add at least one billing line with an amount.",
		};
	}

	const journalRows = values.accountEntries.filter(
		(entry) => parseMoneyNumberInput(entry.debit) > 0 || parseMoneyNumberInput(entry.credit) > 0,
	);
	const rowWithoutAccount = journalRows.find((entry) => !entry.accountCode.trim());
	if (rowWithoutAccount) {
		return {
			isValid: false,
			message: `Select a chart account for the ${rowWithoutAccount.accountTitle || "accounting entry"} row.`,
		};
	}

	const totals = journalRows.reduce(
		(sum, entry) => ({ debit: sum.debit + parseMoneyNumberInput(entry.debit), credit: sum.credit + parseMoneyNumberInput(entry.credit) }),
		{ debit: 0, credit: 0 },
	);
	if (journalRows.length < 2 || Math.abs(totals.debit - totals.credit) > 0.005) {
		return { isValid: false, message: "Accounting entries must have at least two rows and balance." };
	}

	return { isValid: true };
}

function billingInvoiceEntryHasPostableAmount(entry: BillingInvoiceLineEntry) {
	return (
		parseMoneyNumberInput(entry.amount) > 0 ||
		parseMoneyNumberInput(entry.netAmount) > 0 ||
		parseMoneyNumberInput(entry.grossAmount) > 0
	);
}

