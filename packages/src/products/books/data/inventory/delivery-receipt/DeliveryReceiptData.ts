import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import { SalesQuotationCurrencyOptions } from "@gr8books/frontend/products/books/constants/sales/sales-quotation/SalesQuotationConstants";
import type { ItemRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import type { PartyAddress } from "@gr8books/frontend/products/books/types/parties/PartiesTypes";
import type { PaymentTerms } from "@gr8books/frontend/products/books/types/financial-setup/payment-terms/PaymentTermsTypes";
import { calculateAccountsPayableVoucherDueDate } from "@gr8books/frontend/products/books/data/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherData";
import type {
	DeliveryReceiptAccountingEntry,
	DeliveryReceiptFormValues,
	DeliveryReceiptLineEntry,
	DeliveryReceiptRecord,
	DeliveryReceiptStatus,
} from "@gr8books/frontend/products/books/types/inventory/delivery-receipt/DeliveryReceiptTypes";

export const DeliveryReceiptCurrencyOptions = SalesQuotationCurrencyOptions.map((currency) => ({
	name: currency,
	value: currency,
}));

export const DeliveryReceiptStatusOptions = [
	{ name: "Draft", value: "Draft" },
	{ name: "For Approval", value: "For Approval" },
	{ name: "Posted", value: "Posted" },
	{ name: "Disapproved", value: "Disapproved" },
	{ name: "Cancelled", value: "Cancelled" },
];

// DRs that reserve Sales Order qty (Cancelled/Disapproved do not). Approved/Active/Closed are legacy posted statuses.
export const SalesOrderReservingDeliveryReceiptStatuses = ["Draft", "For Approval", "Posted", "Approved", "Active", "Closed"];

type DeliveryReceiptPartyAddressSource = {
	address?: PartyAddress | null;
	addresses?: PartyAddress[];
};

export function formatDeliveryReceiptPartyAddress(address?: PartyAddress | null) {
	if (!address) return "";
	return [address.addressLine1, address.addressLine2, address.barangay, address.cityMunicipality, address.province, address.region]
		.map((part) => (part ?? "").trim())
		.filter(Boolean)
		.join(", ");
}

/** Ship-to uses the party's Delivery address; Billing uses its Billing address. Both fall back to Default, then the primary address. */
export function resolveDeliveryReceiptPartyAddresses(party?: DeliveryReceiptPartyAddressSource | null) {
	const addresses = party?.addresses ?? [];
	const fallback = addresses.find((item) => item.isDefault) ?? party?.address ?? null;

	return {
		shipToAddress: formatDeliveryReceiptPartyAddress(addresses.find((item) => item.isDelivery) ?? fallback),
		billingAddress: formatDeliveryReceiptPartyAddress(addresses.find((item) => item.isBilling) ?? fallback),
	};
}

// DR due date = Delivery Date + payment terms. It is an estimate only:
// the official due date is set on the Sales Invoice (SI Date + terms, see calculateSalesInvoiceDueDate).
export function calculateDeliveryReceiptDueDate(
	values: Pick<DeliveryReceiptFormValues, "deliveryDate" | "terms">,
	terms: Pick<PaymentTerms, "name" | "datemode" | "period">[],
) {
	const term = terms.find((record) => record.name === values.terms) ?? null;
	return calculateAccountsPayableVoucherDueDate(values.deliveryDate, term);
}

export function createBlankDeliveryReceiptLineEntry(
	overrides: Partial<DeliveryReceiptLineEntry> = {},
): DeliveryReceiptLineEntry {
	return {
		id: `dr-line-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
		itemCode: "",
		barcode: "",
		name: "",
		description: "",
		serialNo: "",
		quantity: "",
		uom: "",
		expirationDate: "",
		lotNo: "",
		color: "",
		brand: "",
		size: "",
		model: "",
		binNo: "",
		warehouse: "",
		stockQuantity: "0.00",
		responsibilityCenter: "",
		particulars: "",
		...overrides,
	};
}

export function createBlankDeliveryReceiptAccountingEntry(
	overrides: Partial<DeliveryReceiptAccountingEntry> = {},
): DeliveryReceiptAccountingEntry {
	return {
		id: `dr-accounting-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
		accountCode: "",
		accountTitle: "",
		debit: 0,
		credit: 0,
		partyCode: "",
		partyName: "",
		particulars: "",
		vatType: "",
		atcCode: "",
		responsibilityCenter: "",
		refNo: "",
		...overrides,
	};
}

// The two automatic lines are found by id; the user picks their accounts.
export const DeliveryReceiptCostOfSalesEntryId = "cost-of-sales";
export const DeliveryReceiptInventoryEntryId = "inventory";

export function createDeliveryReceiptAccountingEntries(
	values: Pick<
		DeliveryReceiptFormValues,
		"soNo" | "transactionNo" | "vceCode" | "vceName"
	>,
): DeliveryReceiptAccountingEntry[] {
	return [
		createBlankDeliveryReceiptAccountingEntry({
			id: DeliveryReceiptCostOfSalesEntryId,
			debit: 0,
			partyCode: values.vceCode,
			partyName: values.vceName,
			particulars: values.soNo || values.transactionNo,
			refNo: values.transactionNo,
		}),
		createBlankDeliveryReceiptAccountingEntry({
			id: DeliveryReceiptInventoryEntryId,
			credit: 0,
			partyCode: values.vceCode,
			partyName: values.vceName,
			particulars: values.soNo || values.transactionNo,
			refNo: values.transactionNo,
		}),
	];
}

export function createDeliveryReceiptFormValues(transactionNo = ""): DeliveryReceiptFormValues {
	const today = new Date().toISOString().slice(0, 10);

	return {
		vceCode: "",
		vceName: "",
		billToCode: "",
		billToName: "",
		currency: "PHP",
		exchangeRate: "1.0000",
		address: "",
		billingAddress: "",
		branch: "",
		contactPerson: "",
		contactNo: "",
		remarks: "",
		terms: "",
		dueDate: today,
		deliveryDate: today,
		driverName: "",
		plateNo: "",
		vehicleType: "",
		receivedBy: "",
		deliveryRoute: "",
		proofOfDelivery: [],
		transactionNo,
		documentDate: today,
		soNo: "",
		soDate: "",
		poNo: "",
		status: "Draft",
		projectRef: "",
		projectName: "",
		plNo: "",
		resCenter: "",
		attachments: [],
		accountingEntries: createDeliveryReceiptAccountingEntries({
			soNo: "",
			transactionNo,
			vceCode: "",
			vceName: "",
		}),
		lineEntries: [createBlankDeliveryReceiptLineEntry()],
	};
}

export function createDeliveryReceiptFormValuesFromRecord(
	record: DeliveryReceiptRecord,
): DeliveryReceiptFormValues {
	if (record.formValues) {
		const defaults = createDeliveryReceiptFormValues();

		return {
			...defaults,
			...record.formValues,
			status: normalizeDeliveryReceiptStatus(record.formValues.status),
			accountingEntries: (
				record.formValues.accountingEntries ?? defaults.accountingEntries
			).map((entry) => ({
				...createBlankDeliveryReceiptAccountingEntry(),
				...entry,
			})),
			lineEntries: (record.formValues.lineEntries ?? []).map((entry, index) => ({
				...createBlankDeliveryReceiptLineEntry(),
				...entry,
				id: entry.id || `legacy-dr-line-${index}`,
				quantity: parseMoneyNumberInput(entry.quantity) === 0 ? "" : String(entry.quantity),
			})),
		};
	}

	return {
		...createDeliveryReceiptFormValues(),
		vceCode: record.customerCode,
		vceName: record.customerName,
		billToName: record.customerName,
		deliveryDate: record.deliveryDate,
		documentDate: record.documentDate,
		soNo: record.referenceNo,
		status: normalizeDeliveryReceiptStatus(record.status),
		transactionNo: record.transactionNo,
		plNo: "",
		resCenter: "",
		accountingEntries: createDeliveryReceiptAccountingEntries({
			soNo: record.referenceNo,
			transactionNo: record.transactionNo,
			vceCode: record.customerCode,
			vceName: record.customerName,
		}),
		lineEntries: [createBlankDeliveryReceiptLineEntry()],
	};
}

export function createDeliveryReceiptRecordFromForm(
	values: DeliveryReceiptFormValues,
	existingRecord?: DeliveryReceiptRecord,
): DeliveryReceiptRecord {
	return {
		id: existingRecord?.id ?? "",
		customerCode: values.vceCode,
		customerName: values.vceName,
		deliveryDate: values.deliveryDate,
		documentDate: values.documentDate,
		formValues: {
			...values,
			accountingEntries: values.accountingEntries.map((entry) => ({ ...entry })),
			lineEntries: values.lineEntries.map((entry) => {
				const persistedEntry = { ...entry };
				delete persistedEntry.remainingQuantity;
				delete persistedEntry.currentRemainingQuantity;
				delete persistedEntry.previouslyDeliveredQuantity;
				return persistedEntry;
			}),
		},
		referenceNo: values.soNo || values.poNo || values.projectRef,
		status: normalizeDeliveryReceiptStatus(values.status),
		totalQuantity: calculateDeliveryReceiptTotalQuantity(values.lineEntries),
		transactionNo: values.transactionNo,
	};
}

export function calculateDeliveryReceiptTotalQuantity(
	entries: DeliveryReceiptLineEntry[],
) {
	return entries.reduce(
		(total, entry) => total + parseMoneyNumberInput(entry.quantity),
		0,
	);
}

export function calculateDeliveryReceiptInventoryCost(
	entries: DeliveryReceiptLineEntry[],
	items: ItemRecord[],
) {
	const itemsByCode = new Map(items.map((item) => [item.code.trim().toLowerCase(), item]));
	const itemsById = new Map(items.map((item) => [item.id, item]));
	const itemsBySku = new Map(items.filter((item) => item.skuCode.trim()).map((item) => [item.skuCode.trim().toLowerCase(), item]));
	const itemsByBarcode = new Map(items.filter((item) => item.barcode.trim()).map((item) => [item.barcode.trim().toLowerCase(), item]));
	const total = entries.reduce((amount, entry) => {
		const code = entry.itemCode.trim().toLowerCase();
		const item = (entry.itemId ? itemsById.get(entry.itemId) : undefined) ??
			itemsByCode.get(code) ?? itemsBySku.get(code) ?? itemsByBarcode.get(entry.barcode.trim().toLowerCase());
		return amount + parseMoneyNumberInput(entry.quantity) * (item?.costPrice ?? 0);
	}, 0);
	return Math.round((total + Number.EPSILON) * 100) / 100;
}

export function formatDeliveryReceiptDate(value: string) {
	return new Intl.DateTimeFormat("en-PH", {
		day: "2-digit",
		month: "short",
		year: "numeric",
	}).format(new Date(value));
}

export function formatDeliveryReceiptQuantity(value: number, options: { showZero?: boolean } = {}) {
	if (!Number.isFinite(value)) return "";
	if (Math.abs(value) < 0.005) return options.showZero ? "0.00" : "";

	return value.toLocaleString("en-US", {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2,
	});
}

export function countDeliveryReceiptsByStatus(
	records: DeliveryReceiptRecord[],
	status: DeliveryReceiptStatus,
) {
	return records.filter((record) => record.status === status).length;
}

export function isDeliveryReceiptActiveStatus(status: DeliveryReceiptStatus) {
	return status === "Draft" || status === "For Approval" || status === "Posted";
}

export function formatDeliveryReceiptPercentage(value: number, total: number) {
	if (total === 0) {
		return "0.00% of total";
	}

	return `${((value / total) * 100).toFixed(2)}% of total`;
}

export function deliveryReceiptEntryHasData(entry: DeliveryReceiptLineEntry) {
	return (
		entry.itemCode.trim() !== "" ||
		entry.name.trim() !== "" ||
		entry.description.trim() !== "" ||
		entry.particulars.trim() !== "" ||
		entry.barcode.trim() !== "" ||
		entry.lotNo.trim() !== "" ||
		entry.binNo.trim() !== "" ||
		parseMoneyNumberInput(entry.quantity) > 0
	);
}

export function deliveryReceiptEntryIsComplete(
	entry: DeliveryReceiptLineEntry,
) {
	return (
		(entry.itemCode.trim() !== "" || entry.name.trim() !== "") &&
		parseMoneyNumberInput(entry.quantity) > 0
	);
}

function normalizeDeliveryReceiptStatus(value: string): DeliveryReceiptStatus {
	if (value === "Active" || value === "Approved" || value === "Closed") {
		return "Posted";
	}

	if (value === "Pending") {
		return "For Approval";
	}

	const statuses: DeliveryReceiptStatus[] = [
		"Cancelled",
		"Disapproved",
		"Draft",
		"For Approval",
		"Posted",
	];

	return statuses.includes(value as DeliveryReceiptStatus)
		? (value as DeliveryReceiptStatus)
		: "Draft";
}
