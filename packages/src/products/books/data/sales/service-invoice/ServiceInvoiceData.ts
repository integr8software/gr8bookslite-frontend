import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import type {
	ServiceInvoiceAccountingEntry,
	ServiceInvoiceFormValues,
	ServiceInvoiceLineEntry,
	ServiceInvoiceRecord,
	ServiceInvoiceStatus,
	ServiceInvoiceTotals,
} from "@gr8books/frontend/products/books/types/sales/service-invoice/ServiceInvoiceTypes";

export const ServiceInvoiceStorageKey = "gr8books.service-invoice.records";

export const ServiceInvoiceCurrencyOptions = [
	{ name: "PHP", value: "PHP" },
	{ name: "USD", value: "USD" },
];

export const ServiceInvoicePartyOptions = [
	{
		label: "CUST-001",
		name: "North Harbor Office Depot",
		selectedDetails: "CUST-001",
		value: "North Harbor Office Depot",
	},
	{
		label: "CUST-002",
		name: "Aster Foods Corporation",
		selectedDetails: "CUST-002",
		value: "Aster Foods Corporation",
	},
	{
		label: "CUST-003",
		name: "Bluecrest Trading",
		selectedDetails: "CUST-003",
		value: "Bluecrest Trading",
	},
	{
		label: "CUST-004",
		name: "Harborview Logistics",
		selectedDetails: "CUST-004",
		value: "Harborview Logistics",
	},
];

export const ServiceInvoiceResponsibilityCenterOptions = [
	{ name: "CC-ADM-001", value: "CC-ADM-001" },
	{ name: "CC-SLS-001", value: "CC-SLS-001" },
	{ name: "CC-OPS-001", value: "CC-OPS-001" },
];

export const ServiceInvoiceStatusOptions = [
	{ name: "Draft", value: "Draft" },
	{ name: "For Approval", value: "For Approval" },
	{ name: "Posted", value: "Posted" },
	{ name: "Disapproved", value: "Disapproved" },
	{ name: "Cancelled", value: "Cancelled" },
];

export const ServiceInvoiceTermOptions = [
	{ name: "--Select Terms--", value: "" },
	{ name: "Due on receipt", value: "Due on receipt" },
	{ name: "Net 15", value: "Net 15" },
	{ name: "Net 30", value: "Net 30" },
];

export const ServiceInvoiceDefaultAccountOptions = [
	{ name: "Accounts Receivable - Trade", value: "Accounts Receivable - Trade" },
	{ name: "Service Revenue", value: "Service Revenue" },
	{ name: "Unearned Revenue", value: "Unearned Revenue" },
];

export const ServiceInvoiceTeamOptions = [
	{ name: "--Select Team--", value: "" },
	{ name: "Operations", value: "Operations" },
	{ name: "Sales", value: "Sales" },
	{ name: "Admin", value: "Admin" },
];

export const ServiceInvoiceVatTypeOptions = [
	{ name: "VAT (12%)", value: "VAT (12%)" },
	{ name: "Zero-rated", value: "Zero-rated" },
	{ name: "VAT Exempt", value: "VAT Exempt" },
];

export const ServiceInvoiceBooleanOptions = [
	{ name: "True", value: "True" },
	{ name: "False", value: "False" },
];

export const ServiceInvoiceTaxTypeOptions = [
	{ name: "0.00", value: "0.00" },
	{ name: "1.00", value: "1.00" },
	{ name: "2.00", value: "2.00" },
	{ name: "5.00", value: "5.00" },
];

export const MockServiceInvoices: ServiceInvoiceRecord[] = [
	{
		id: "svi-001",
		amount: 18450,
		customerCode: "CUST-001",
		customerName: "North Harbor Office Depot",
		documentDate: "2026-07-15",
		invoiceNo: "SVI-2026-0001",
		referenceNo: "PO-2026-0192",
		status: "Draft",
		transactionNo: "SVI-2026-0001",
	},
	{
		id: "svi-002",
		amount: 62500,
		customerCode: "CUST-002",
		customerName: "Aster Foods Corporation",
		documentDate: "2026-07-11",
		invoiceNo: "SVI-2026-0002",
		referenceNo: "JO-2026-0048",
		status: "For Approval",
		transactionNo: "SVI-2026-0002",
	},
	{
		id: "svi-003",
		amount: 93800,
		customerCode: "CUST-003",
		customerName: "Harborview Logistics",
		documentDate: "2026-07-08",
		invoiceNo: "SVI-2026-0003",
		referenceNo: "SO-2026-0105",
		status: "Posted",
		transactionNo: "SVI-2026-0003",
	},
];

export function createBlankServiceInvoiceLineEntry(
	overrides: Partial<ServiceInvoiceLineEntry> = {},
): ServiceInvoiceLineEntry {
	return {
		id: `svi-line-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
		description: "",
		particulars: "",
		amount: "0.00",
		quantity: "0.00",
		netAmount: "0.00",
		vatAmount: "0.00",
		wvatAmount: "0.00",
		ewtAmount: "0.00",
		discountPercent: "",
		discountAmount: "0.00",
		grossAfterDiscount: "0.00",
		netOfVatAmount: "0.00",
		grossAmount: "0.00",
		vatType: "VAT (12%)",
		vatable: "True",
		vatInclusive: "False",
		withWvat: "False",
		wvatType: "0.00",
		withEwt: "False",
		ewtType: "0.00",
		responsibilityCenter: "",
		...overrides,
	};
}

export function createServiceInvoiceFormValues(): ServiceInvoiceFormValues {
	const today = new Date().toISOString().slice(0, 10);
	const lineEntries = [createBlankServiceInvoiceLineEntry()];

	const values = {
		attachments: [],
		address: "",
		billToName: "",
		code: "",
		name: "",
		currency: "PHP",
		exchangeRate: "1.0000",
		contactPerson: "",
		contactNo: "",
		remarks: "",
		terms: "",
		dueDate: today,
		description: "",
		defaultAccount: "Accounts Receivable - Trade",
		teamAssigned: "",
		startDate: today,
		expirationDate: today,
		dateFrom: "",
		dateTo: "",
		createdBy: "",
		netAmount: "0.00",
		vatAmount: "0.00",
		wvatAmount: "0.00",
		ewtAmount: "0.00",
		discountAmount: "0.00",
		grossAmount: "0.00",
		salesAssociate: "",
		residentCustomerName: "",
		recoupment: "0.00",
		donation: "0.00",
		partnersClientCode: "",
		partnersClientName: "",
		// Filled from the backend number suggestion (Transaction Number Setup, module SVI) on Add.
		transactionNo: "",
		documentDate: today,
		sjNo: "",
		joNo: "",
		customerPoNo: "",
		invoiceNo: "",
		referenceNo: "",
		businessStyle: "",
		status: "Draft",
		projectRef: "",
		projectCode: "",
		projectName: "",
		lineEntries,
	};

	return {
		...values,
		accountingEntries: createServiceInvoiceAccountingEntries(values),
	};
}

export function createServiceInvoiceFormValuesFromRecord(
	record: ServiceInvoiceRecord,
): ServiceInvoiceFormValues {
	if (record.formValues) {
		const defaultValues = createServiceInvoiceFormValues();
		const formValues = {
			...defaultValues,
			...record.formValues,
			lineEntries: record.formValues.lineEntries.map((entry) => ({ ...entry })),
		};

		return {
			...formValues,
			accountingEntries:
				record.formValues.accountingEntries?.map((entry) => ({ ...entry })) ??
				createServiceInvoiceAccountingEntries(formValues),
		};
	}

	const values = {
		...createServiceInvoiceFormValues(),
		code: record.customerCode,
		name: record.customerName,
		documentDate: record.documentDate,
		grossAmount: record.amount.toFixed(2),
		invoiceNo: record.invoiceNo,
		netAmount: record.amount.toFixed(2),
		referenceNo: record.referenceNo,
		status: record.status,
		transactionNo: record.transactionNo,
		lineEntries: [
			createBlankServiceInvoiceLineEntry({
				description: "Professional services",
				grossAmount: record.amount.toFixed(2),
				netAmount: record.amount.toFixed(2),
				particulars: record.referenceNo,
			}),
		],
	};

	return {
		...values,
		accountingEntries: createServiceInvoiceAccountingEntries(values),
	};
}

export function createServiceInvoiceRecordFromForm(
	values: ServiceInvoiceFormValues,
	existingRecord?: ServiceInvoiceRecord,
): ServiceInvoiceRecord {
	const totals = calculateServiceInvoiceTotals(values.lineEntries);
	const amount = totals.grossAmount || parseMoneyNumberInput(values.grossAmount);

	return {
		id: existingRecord?.id ?? `svi-${Date.now()}`,
		amount,
		customerCode: values.code,
		customerName: values.name,
		documentDate: values.documentDate,
		formValues: {
			...values,
			lineEntries: values.lineEntries.map((entry) => ({ ...entry })),
		},
		invoiceNo: values.invoiceNo || values.transactionNo,
		referenceNo: values.referenceNo || values.joNo,
		status: normalizeServiceInvoiceStatus(values.status),
		transactionNo: values.transactionNo,
	};
}

export function calculateServiceInvoiceTotals(
	entries: ServiceInvoiceLineEntry[],
): ServiceInvoiceTotals {
	return entries.reduce(
		(summary, entry) => ({
			discountAmount:
				summary.discountAmount + parseMoneyNumberInput(entry.discountAmount),
			ewtAmount: summary.ewtAmount + parseMoneyNumberInput(entry.ewtAmount),
			grossAmount:
				summary.grossAmount + parseMoneyNumberInput(entry.grossAmount),
			netAmount: summary.netAmount + parseMoneyNumberInput(entry.netAmount),
			vatAmount: summary.vatAmount + parseMoneyNumberInput(entry.vatAmount),
			wvatAmount: summary.wvatAmount + parseMoneyNumberInput(entry.wvatAmount),
		}),
		{
			discountAmount: 0,
			ewtAmount: 0,
			grossAmount: 0,
			netAmount: 0,
			vatAmount: 0,
			wvatAmount: 0,
		},
	);
}

/**
 * Applies the withholding tax to every line. The customer's Default Sales CWT rate wins; without one, a line
 * copied from a Service Quotation keeps its quoted rate, and any other line has no withholding.
 * The base is the line total net of VAT, as in Sales Invoice.
 */
export function applyServiceInvoiceEwt(values: ServiceInvoiceFormValues, partyRate?: number): ServiceInvoiceFormValues {
	const isFromQuotation = Boolean(values.referenceNo.trim());
	const lineEntries = values.lineEntries.map((line) => {
		const quotedRate = isFromQuotation && line.withEwt.toLowerCase() === "true" ? parseMoneyNumberInput(line.ewtType) : 0;
		const rate = Math.max(partyRate ?? quotedRate, 0);
		const netOfVat = Math.max(parseMoneyNumberInput(line.grossAmount) - parseMoneyNumberInput(line.vatAmount), 0);
		return {
			...line,
			ewtAmount: roundServiceInvoiceMoney(netOfVat * (rate / 100)).toFixed(2),
			ewtType: rate.toFixed(2),
			withEwt: rate > 0 ? "True" : "False",
		};
	});

	return { ...values, ewtAmount: calculateServiceInvoiceTotals(lineEntries).ewtAmount.toFixed(2), lineEntries };
}

export type ServiceInvoiceAccount = { accountCode: string; accountTitle: string };

/**
 * Real chart accounts for the SVI journal (no hardcoded codes):
 * - accountsReceivable: customer's Default Receivable Account, else posting "Accounts Receivable - Trade".
 * - outputVat: Tax Maintenance `output-sales` default, else posting "Output VAT".
 * - salesDiscount: posting "Sales Discount - Trade" / "Sales Discount".
 * - revenueAccountFor: the line service's Services revenue account, else posting "Service Revenue".
 */
export type ServiceInvoiceAccountContext = {
	accountsReceivable?: ServiceInvoiceAccount;
	outputVat?: ServiceInvoiceAccount;
	salesDiscount?: ServiceInvoiceAccount;
	revenueAccountFor?: (line: ServiceInvoiceLineEntry) => ServiceInvoiceAccount | undefined;
};

const ServiceInvoiceRevenueEntryId = "service-revenue";

function roundServiceInvoiceMoney(value: number) {
	return Math.round(value * 100) / 100;
}

function getServiceInvoiceLineRevenue(line: ServiceInvoiceLineEntry) {
	return (
		parseMoneyNumberInput(line.grossAmount) +
		parseMoneyNumberInput(line.discountAmount) -
		parseMoneyNumberInput(line.vatAmount)
	);
}

function createServiceInvoiceAccountingEntry(
	entry: Pick<ServiceInvoiceAccountingEntry, "id" | "accountCode" | "accountTitle" | "debit" | "credit">,
	previous?: ServiceInvoiceAccountingEntry,
): ServiceInvoiceAccountingEntry {
	return {
		partyCode: "",
		partyName: "",
		particulars: "",
		vatType: "",
		atcCode: "",
		responsibilityCenter: "",
		refNo: "",
		...previous,
		...entry,
	};
}

export function createServiceInvoiceAccountingEntries(
	{ code, lineEntries, name }: Pick<ServiceInvoiceFormValues, "lineEntries"> & Partial<Pick<ServiceInvoiceFormValues, "code" | "name">>,
	context: ServiceInvoiceAccountContext = {},
	existingEntries: ServiceInvoiceAccountingEntry[] = [],
): ServiceInvoiceAccountingEntry[] {
	const totals = calculateServiceInvoiceTotals(lineEntries);
	const receivableAmount = roundServiceInvoiceMoney(Math.max(0, totals.grossAmount));
	const discountAmount = roundServiceInvoiceMoney(Math.max(0, totals.discountAmount));
	const vatAmount = roundServiceInvoiceMoney(Math.max(0, totals.vatAmount));
	const revenueAmount = roundServiceInvoiceMoney(Math.max(0, receivableAmount + discountAmount - vatAmount));

	// Revenue is split per Services revenue account; rounding remainder goes to the largest group.
	const revenueGroups = new Map<string, ServiceInvoiceAccount & { amount: number }>();
	for (const line of lineEntries) {
		const amount = getServiceInvoiceLineRevenue(line);
		if (amount <= 0) continue;
		const account = context.revenueAccountFor?.(line);
		const key = account?.accountCode ?? "";
		const group = revenueGroups.get(key) ?? { accountCode: account?.accountCode ?? "", accountTitle: account?.accountTitle ?? "Service Revenue", amount: 0 };
		group.amount += amount;
		revenueGroups.set(key, group);
	}
	const revenueEntries = [...revenueGroups.values()].map((group) => ({ ...group, amount: roundServiceInvoiceMoney(group.amount) }));
	if (revenueEntries.length > 0) {
		const remainder = roundServiceInvoiceMoney(revenueAmount - revenueEntries.reduce((sum, group) => sum + group.amount, 0));
		const largest = revenueEntries.reduce((max, group) => (group.amount > max.amount ? group : max), revenueEntries[0]);
		largest.amount = roundServiceInvoiceMoney(largest.amount + remainder);
	}

	const standardEntries = [
		{
			id: "accounts-receivable",
			accountCode: context.accountsReceivable?.accountCode ?? "",
			accountTitle: context.accountsReceivable?.accountTitle ?? "Accounts Receivable - Trade",
			debit: receivableAmount,
			credit: 0,
		},
		{
			id: "sales-discount",
			accountCode: context.salesDiscount?.accountCode ?? "",
			accountTitle: context.salesDiscount?.accountTitle ?? "Sales Discount",
			debit: discountAmount,
			credit: 0,
		},
		{
			id: "output-tax",
			accountCode: context.outputVat?.accountCode ?? "",
			accountTitle: context.outputVat?.accountTitle ?? "Output VAT",
			debit: 0,
			credit: vatAmount,
		},
		...revenueEntries.map((group, index) => ({
			id: index === 0 ? ServiceInvoiceRevenueEntryId : `${ServiceInvoiceRevenueEntryId}:${group.accountCode || index}`,
			accountCode: group.accountCode,
			accountTitle: group.accountTitle,
			debit: 0,
			credit: group.amount,
		})),
	].filter((entry) => entry.debit > 0 || entry.credit > 0);

	return standardEntries.map((entry) => {
		const previous = existingEntries.find((candidate) => candidate.id === entry.id);
		// A resolved account wins; otherwise keep an account the user picked on the same row.
		const keepsPrevious = !entry.accountCode && Boolean(previous?.accountCode.trim());
		const row = createServiceInvoiceAccountingEntry(
			keepsPrevious ? { ...entry, accountCode: previous!.accountCode, accountTitle: previous!.accountTitle } : entry,
			previous,
		);
		// Every journal line carries the invoice customer, as in Sales Invoice.
		return name === undefined ? row : { ...row, partyCode: code ?? "", partyName: name };
	});
}

export function getInitialServiceInvoices() {
	return readStoredServiceInvoices() ?? MockServiceInvoices;
}

export function readStoredServiceInvoices() {
	if (typeof window === "undefined") {
		return null;
	}

	const storedRecords = window.localStorage.getItem(ServiceInvoiceStorageKey);

	if (!storedRecords) {
		return null;
	}

	try {
		const parsedRecords = JSON.parse(storedRecords) as ServiceInvoiceRecord[];

		return Array.isArray(parsedRecords)
			? parsedRecords.map(normalizeStoredServiceInvoiceRecord)
			: null;
	} catch {
		return null;
	}
}

export function writeStoredServiceInvoices(records: ServiceInvoiceRecord[]) {
	if (typeof window === "undefined") {
		return;
	}

	window.localStorage.setItem(ServiceInvoiceStorageKey, JSON.stringify(records));
}

export function formatServiceInvoiceAmount(amount: number) {
	return amount.toLocaleString("en-US", {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2,
	});
}

export function formatServiceInvoiceCurrency(amount: number) {
	return new Intl.NumberFormat("en-PH", {
		currency: "PHP",
		style: "currency",
	}).format(amount);
}

export function formatServiceInvoiceDate(value: string) {
	return new Intl.DateTimeFormat("en-PH", {
		day: "2-digit",
		month: "short",
		year: "numeric",
	}).format(new Date(value));
}

export function countServiceInvoicesByStatus(
	records: ServiceInvoiceRecord[],
	status: ServiceInvoiceStatus,
) {
	return records.filter((record) => record.status === status).length;
}

export function isServiceInvoiceActiveStatus(status: ServiceInvoiceStatus) {
	return status === "For Approval" || status === "Posted";
}

export function formatServiceInvoicePercentage(value: number, total: number) {
	if (total === 0) {
		return "0.00% of total";
	}

	return `${((value / total) * 100).toFixed(2)}% of total`;
}

export function serviceInvoiceEntryHasData(entry: ServiceInvoiceLineEntry) {
	return (
		entry.description.trim() !== "" ||
		entry.particulars.trim() !== "" ||
		entry.responsibilityCenter.trim() !== "" ||
		parseMoneyNumberInput(entry.amount) > 0 ||
		parseMoneyNumberInput(entry.netAmount) > 0 ||
		parseMoneyNumberInput(entry.grossAmount) > 0
	);
}

export function serviceInvoiceEntryIsComplete(entry: ServiceInvoiceLineEntry) {
	return (
		entry.description.trim() !== "" &&
		(parseMoneyNumberInput(entry.netAmount) > 0 ||
			parseMoneyNumberInput(entry.grossAmount) > 0)
	);
}

function normalizeServiceInvoiceStatus(value: string): ServiceInvoiceStatus {
	const legacyStatusMap: Record<string, ServiceInvoiceStatus> = {
		Active: "Posted",
		Approved: "Posted",
		Closed: "Posted",
		Pending: "For Approval",
	};
	const statuses: ServiceInvoiceStatus[] = [
		"Cancelled",
		"Disapproved",
		"Draft",
		"For Approval",
		"Posted",
	];

	if (legacyStatusMap[value]) {
		return legacyStatusMap[value];
	}

	return statuses.includes(value as ServiceInvoiceStatus)
		? (value as ServiceInvoiceStatus)
		: "Draft";
}

function normalizeStoredServiceInvoiceRecord(
	record: ServiceInvoiceRecord,
): ServiceInvoiceRecord {
	const status = normalizeServiceInvoiceStatus(record.status);

	return {
		...record,
		formValues: record.formValues
			? {
					...record.formValues,
					status: normalizeServiceInvoiceStatus(record.formValues.status),
				}
			: record.formValues,
		status,
	};
}
