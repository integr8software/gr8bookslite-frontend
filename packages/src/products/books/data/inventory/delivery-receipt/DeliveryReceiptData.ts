import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import { SalesQuotationCurrencyOptions } from "@gr8books/frontend/products/books/constants/sales/sales-quotation/SalesQuotationConstants";
import type { ItemRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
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

export function createDeliveryReceiptAccountingEntries(
	values: Pick<
		DeliveryReceiptFormValues,
		"soNo" | "transactionNo" | "vceCode" | "vceName"
	>,
): DeliveryReceiptAccountingEntry[] {
	return [
		createBlankDeliveryReceiptAccountingEntry({
			accountTitle: "Cost of Goods Sold",
			debit: 0,
			partyCode: values.vceCode,
			partyName: values.vceName,
			particulars: values.soNo || values.transactionNo,
			refNo: values.transactionNo,
		}),
		createBlankDeliveryReceiptAccountingEntry({
			accountTitle: "Inventory",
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
		branch: "",
		contactPerson: "",
		contactNo: "",
		remarks: "",
		terms: "",
		dueDate: today,
		deliveryDate: today,
		driverName: "",
		plateNo: "",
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

export function formatDeliveryReceiptQuantity(value: number) {
	if (!Number.isFinite(value) || Math.abs(value) < 0.005) return "";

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
