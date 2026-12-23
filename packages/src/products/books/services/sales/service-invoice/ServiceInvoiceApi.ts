import {
	serviceInvoiceControllerCreateV1,
	serviceInvoiceControllerFindAllV1,
	serviceInvoiceControllerFindOneV1,
	serviceInvoiceControllerSuggestTransactionNumberV1,
	serviceInvoiceControllerUpdateStatusV1,
	serviceInvoiceControllerUpdateV1,
} from "@gr8books/frontend/shared/generated/api/service-invoice/service-invoice";
import type {
	CreateServiceInvoiceDto,
	ServiceInvoiceControllerFindAllV1Params,
	ServiceInvoiceResponseDto,
	ServiceInvoiceResponseDtoStatus,
	UpdateServiceInvoiceStatusDto,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import type {
	ServiceInvoiceAccountingEntry,
	ServiceInvoiceFormValues,
	ServiceInvoiceLineEntry,
	ServiceInvoiceRecord,
	ServiceInvoiceStatus,
} from "@gr8books/frontend/products/books/types/sales/service-invoice/ServiceInvoiceTypes";

// Not in the generated API client yet.
type WithCustomerPoNo = { customerPoNo?: string | null };
type WithServicePeriod = { dateFrom?: string | null; dateTo?: string | null };

const ZeroMoneyAmount = "0.00";

export type ServiceInvoiceListData = Awaited<
	ReturnType<typeof serviceInvoiceControllerFindAllV1>
>;

export type ServiceInvoiceNumberSuggestion = Awaited<
	ReturnType<typeof serviceInvoiceControllerSuggestTransactionNumberV1>
>;

type ServiceInvoiceListQuery = {
	amountFrom?: number | null;
	amountTo?: number | null;
	branchUnitId?: number | null;
	documentDateFrom?: string | null;
	documentDateTo?: string | null;
	limit?: number;
	page?: number;
	search?: string | null;
	sortBy?: ServiceInvoiceControllerFindAllV1Params["sortBy"];
	sortDirection?: ServiceInvoiceControllerFindAllV1Params["sortDirection"];
	status?: ServiceInvoiceStatus | "all" | null;
};

const StatusFromApi: Record<string, ServiceInvoiceStatus> = {
	CANCELLED: "Cancelled",
	DISAPPROVED: "Disapproved",
	DRAFT: "Draft",
	FOR_APPROVAL: "For Approval",
	POSTED: "Posted",
};

const StatusToApi: Record<
	ServiceInvoiceStatus,
	UpdateServiceInvoiceStatusDto["status"]
> = {
	Cancelled: "CANCELLED",
	Disapproved: "DISAPPROVED",
	Draft: "DRAFT",
	"For Approval": "FOR_APPROVAL",
	Posted: "POSTED",
};

export async function fetchServiceInvoices(
	query: ServiceInvoiceListQuery = {},
): Promise<ServiceInvoiceListData> {
	return serviceInvoiceControllerFindAllV1(
		cleanQueryParams({
			amountFrom: query.amountFrom,
			amountTo: query.amountTo,
			branchUnitId: query.branchUnitId,
			documentDateFrom: query.documentDateFrom,
			documentDateTo: query.documentDateTo,
			limit: query.limit ?? 500,
			page: query.page ?? 1,
			search: query.search,
			sortBy: query.sortBy ?? "documentDate",
			sortDirection: query.sortDirection ?? "desc",
			status:
				query.status && query.status !== "all"
					? mapStatusToApi(query.status)
					: undefined,
		}),
	);
}

const ExportPageSize = 500;

/** Every Service Invoice of the branch, for exports. Throws when the pages do not add up to the total. */
export async function fetchAllServiceInvoices(branchUnitId: number | null): Promise<ServiceInvoiceListData["invoices"]> {
	const invoices = new Map<string, ServiceInvoiceListData["invoices"][number]>();
	let page = 1;
	let total = 0;
	do {
		const data = await fetchServiceInvoices({ branchUnitId, limit: ExportPageSize, page });
		total = data.pagination.total;
		data.invoices.forEach((invoice) => invoices.set(invoice.id, invoice));
		if (data.invoices.length === 0) break;
		page += 1;
	} while ((page - 1) * ExportPageSize < total);

	if (invoices.size < total) throw new Error("The records changed while exporting. Try again.");
	return [...invoices.values()];
}

export async function fetchServiceInvoice(
	id: string,
	query: Pick<ServiceInvoiceListQuery, "branchUnitId"> = {},
): Promise<ServiceInvoiceRecord> {
	const response = await serviceInvoiceControllerFindOneV1(
		id,
		cleanQueryParams({ branchUnitId: query.branchUnitId }),
	);

	return mapApiServiceInvoice(response.invoice);
}

export async function fetchServiceInvoiceNumberSuggestion(
	branchUnitId?: number | null,
): Promise<ServiceInvoiceNumberSuggestion> {
	return serviceInvoiceControllerSuggestTransactionNumberV1(
		cleanQueryParams({ branchUnitId }),
	);
}

// submitForApproval: Save (not Save as Draft) asks the backend to route the invoice to Approval Management.
export async function createServiceInvoice(
	values: ServiceInvoiceFormValues,
	branchUnitId?: number | null,
	submitForApproval = false,
): Promise<ServiceInvoiceRecord> {
	const response = await serviceInvoiceControllerCreateV1({
		...toApiServiceInvoicePayload(values, branchUnitId),
		submitForApproval,
	});

	return mapApiServiceInvoice(response.invoice);
}

export async function updateServiceInvoice(
	record: ServiceInvoiceRecord,
	branchUnitId?: number | null,
	submitForApproval = false,
): Promise<ServiceInvoiceRecord> {
	const response = await serviceInvoiceControllerUpdateV1(record.id, {
		...toApiServiceInvoicePayload(
			record.formValues ?? createFormValuesFromRecord(record),
			branchUnitId,
		),
		submitForApproval,
	});

	return mapApiServiceInvoice(response.invoice);
}

export async function updateServiceInvoiceStatus(input: {
	recordId: string;
	status: ServiceInvoiceStatus;
}): Promise<ServiceInvoiceRecord> {
	const response = await serviceInvoiceControllerUpdateStatusV1(input.recordId, {
		status: mapStatusToApi(input.status),
	});

	return mapApiServiceInvoice(response.invoice);
}

export function mapApiServiceInvoice(
	invoice: ServiceInvoiceResponseDto,
): ServiceInvoiceRecord {
	const formValues = createFormValuesFromApi(invoice);

	return {
		amount: invoice.grossAmount,
		customerCode: invoice.customerCode,
		customerName: invoice.customerName,
		documentDate: invoice.documentDate,
		formValues,
		id: invoice.id,
		invoiceNo: invoice.invoiceNo ?? "",
		receivableAccountCode: invoice.receivableAccountCode,
		receivableAccountTitle: invoice.receivableAccountTitle,
		referenceNo: invoice.referenceNo ?? "",
		status: mapStatusFromApi(invoice.status),
		transactionNo: invoice.transactionNo,
	};
}

function createFormValuesFromApi(
	invoice: ServiceInvoiceResponseDto,
): ServiceInvoiceFormValues {
	const lineEntries = invoice.details.map(mapApiServiceInvoiceDetail);

	return {
		attachments: (invoice as ServiceInvoiceResponseDto & { attachments?: ServiceInvoiceFormValues["attachments"] }).attachments ?? [],
		accountingEntries: invoice.journalEntries.map(mapApiJournalEntry),
		address: invoice.address ?? "",
		billToName: invoice.billToName ?? "",
		businessStyle: invoice.businessStyle ?? "",
		code: invoice.customerCode,
		contactNo: invoice.contactNo ?? "",
		contactPerson: invoice.contactPerson ?? "",
		createdBy: invoice.createdBy ?? "",
		currency: invoice.currency,
		customerPoNo: (invoice as ServiceInvoiceResponseDto & WithCustomerPoNo).customerPoNo ?? "",
		dateFrom: (invoice as ServiceInvoiceResponseDto & WithServicePeriod).dateFrom ?? "",
		dateTo: (invoice as ServiceInvoiceResponseDto & WithServicePeriod).dateTo ?? "",
		defaultAccount: invoice.receivableAccountTitle,
		description: lineEntries[0]?.description ?? "",
		discountAmount: invoice.discountAmount.toFixed(2),
		donation: ZeroMoneyAmount,
		documentDate: invoice.documentDate,
		dueDate: invoice.dueDate,
		ewtAmount: invoice.ewtAmount.toFixed(2),
		exchangeRate: invoice.exchangeRate.toFixed(4),
		expirationDate: invoice.dueDate,
		grossAmount: invoice.grossAmount.toFixed(2),
		invoiceNo: invoice.invoiceNo ?? "",
		joNo: "",
		lineEntries,
		name: invoice.customerName,
		netAmount: invoice.netAmount.toFixed(2),
		partnersClientCode: "",
		partnersClientName: "",
		projectCode: invoice.projectCode ?? "",
		projectName: invoice.projectName ?? "",
		projectRef: invoice.projectRef ?? "",
		recoupment: ZeroMoneyAmount,
		referenceNo: invoice.referenceNo ?? "",
		remarks: invoice.remarks ?? "",
		residentCustomerName: "",
		salesAssociate: invoice.salesAssociate ?? "",
		sjNo: "",
		startDate: invoice.documentDate,
		status: mapStatusFromApi(invoice.status),
		teamAssigned: invoice.teamAssigned ?? "",
		terms: invoice.terms ?? "",
		transactionNo: invoice.transactionNo,
		vatAmount: invoice.vatAmount.toFixed(2),
		wvatAmount: invoice.wvatAmount.toFixed(2),
	};
}

function mapApiServiceInvoiceDetail(
	detail: ServiceInvoiceResponseDto["details"][number],
): ServiceInvoiceLineEntry {
	const derivedAmounts = getDerivedServiceInvoiceDetailAmounts(detail);

	return {
		amount: detail.amount.toFixed(2),
		description: detail.description,
		discountAmount: detail.discountAmount.toFixed(2),
		discountPercent: detail.discountPercent.toFixed(2),
		ewtAmount: detail.ewtAmount.toFixed(2),
		ewtType: detail.ewtType ?? "",
		grossAmount: detail.grossAmount.toFixed(2),
		grossAfterDiscount: derivedAmounts.grossAfterDiscount.toFixed(2),
		id: detail.id,
		netAmount: detail.netAmount.toFixed(2),
		netOfVatAmount: derivedAmounts.netOfVatAmount.toFixed(2),
		particulars: detail.particulars ?? "",
		quantity: detail.quantity.toFixed(2),
		responsibilityCenter: detail.responsibilityCenter ?? "",
		vatAmount: detail.vatAmount.toFixed(2),
		vatInclusive: detail.vatInclusive ? "True" : "False",
		vatType: detail.vatType ?? "",
		vatable: detail.vatable ? "True" : "False",
		withEwt: detail.withEwt ? "True" : "False",
		withWvat: detail.withWvat ? "True" : "False",
		wvatAmount: detail.wvatAmount.toFixed(2),
		wvatType: detail.wvatType ?? "",
	};
}

function getDerivedServiceInvoiceDetailAmounts(
	detail: ServiceInvoiceResponseDto["details"][number],
) {
	const grossAmount = detail.amount * Math.max(detail.quantity, 0);
	const discountAmount =
		grossAmount * (Math.max(detail.discountPercent, 0) / 100);
	const grossAfterDiscount = Math.max(grossAmount - discountAmount, 0);
	const netOfVatAmount =
		detail.vatable && detail.vatInclusive
			? Math.max(grossAfterDiscount - detail.vatAmount, 0)
			: grossAfterDiscount;

	return { grossAfterDiscount, netOfVatAmount };
}

function mapApiJournalEntry(
	entry: ServiceInvoiceResponseDto["journalEntries"][number],
): ServiceInvoiceAccountingEntry {
	return {
		accountCode: entry.accountCode,
		accountTitle: entry.accountTitle,
		atcCode: entry.atcCode ?? "",
		credit: entry.credit,
		debit: entry.debit,
		id: entry.id,
		partyCode: entry.partyCode ?? "",
		partyName: entry.partyName ?? "",
		particulars: entry.particulars ?? "",
		refNo: entry.refNo ?? "",
		responsibilityCenter: entry.responsibilityCenter ?? "",
		vatType: entry.vatType ?? "",
	};
}

function toApiServiceInvoicePayload(
	values: ServiceInvoiceFormValues,
	branchUnitId?: number | null,
): CreateServiceInvoiceDto {
	const currencyCode = values.currency.trim();
	const exchangeRate = toExchangeRate(values.exchangeRate);

	return {
		address: cleanOptional(values.address),
		billToName: cleanOptional(values.billToName),
		branchUnitId: branchUnitId ?? undefined,
		businessStyle: cleanOptional(values.businessStyle),
		contactNo: cleanOptional(values.contactNo),
		contactPerson: cleanOptional(values.contactPerson),
		currency: currencyCode,
		customerCode: values.code.trim(),
		customerName: values.name.trim(),
		customerPoNo: cleanOptional(values.customerPoNo),
		dateFrom: values.dateFrom || null,
		dateTo: values.dateTo || null,
		details: values.lineEntries.map((line, index) => ({
			amount: toNumber(line.amount),
			description: line.description.trim(),
			discountAmount: toNumber(line.discountAmount),
			discountPercent: toNumber(line.discountPercent),
			ewtAmount: toNumber(line.ewtAmount),
			ewtType: cleanOptional(line.ewtType),
			grossAmount: toNumber(line.grossAmount),
			lineNumber: index + 1,
			netAmount: toNumber(line.netAmount),
			particulars: cleanOptional(line.particulars),
			quantity: toNumber(line.quantity),
			responsibilityCenter: cleanOptional(line.responsibilityCenter),
			vatAmount: toNumber(line.vatAmount),
			vatInclusive: toBoolean(line.vatInclusive),
			vatType: cleanOptional(line.vatType),
			vatable: toBoolean(line.vatable),
			withEwt: toBoolean(line.withEwt),
			withWvat: toBoolean(line.withWvat),
			wvatAmount: toNumber(line.wvatAmount),
			wvatType: cleanOptional(line.wvatType),
		})),
		discountAmount: toNumber(values.discountAmount),
		documentDate: values.documentDate,
		dueDate: values.dueDate,
		ewtAmount: toNumber(values.ewtAmount),
		exchangeRate,
		grossAmount: toNumber(values.grossAmount),
		invoiceNo: cleanOptional(values.invoiceNo),
		journalEntries: values.accountingEntries.map((entry, index) => ({
			accountCode: entry.accountCode.trim(),
			accountTitle: entry.accountTitle.trim(),
			atcCode: cleanOptional(entry.atcCode),
			credit: toNumber(entry.credit),
			currencyCode,
			debit: toNumber(entry.debit),
			exchangeRate,
			lineNumber: index + 1,
			particulars: cleanOptional(entry.particulars),
			partyCode: cleanOptional(entry.partyCode),
			partyName: cleanOptional(entry.partyName),
			referenceType: "SI",
			refNo: cleanOptional(entry.refNo),
			responsibilityCenter: cleanOptional(entry.responsibilityCenter),
			vatType: cleanOptional(entry.vatType),
		})),
		netAmount: toNumber(values.netAmount),
		projectCode: cleanOptional(values.projectCode),
		projectName: cleanOptional(values.projectName),
		projectRef: cleanOptional(values.projectRef),
		receivableAccountCode:
			values.accountingEntries[0]?.accountCode.trim() || values.defaultAccount.trim(),
		receivableAccountTitle: values.defaultAccount.trim(),
		referenceNo: cleanOptional(values.referenceNo),
		remarks: cleanOptional(values.remarks),
		salesAssociate: cleanOptional(values.salesAssociate),
		teamAssigned: cleanOptional(values.teamAssigned),
		termId: null,
		terms: cleanOptional(values.terms),
		transactionNo: cleanOptional(values.transactionNo),
		vatAmount: toNumber(values.vatAmount),
		wvatAmount: toNumber(values.wvatAmount),
		attachments: values.attachments,
	} as CreateServiceInvoiceDto & WithCustomerPoNo & WithServicePeriod;
}

function createFormValuesFromRecord(
	record: ServiceInvoiceRecord,
): ServiceInvoiceFormValues {
	const today = new Date().toISOString().slice(0, 10);

	return {
		accountingEntries: [],
		attachments: [],
		address: "",
		billToName: "",
		businessStyle: "",
		code: record.customerCode,
		contactNo: "",
		contactPerson: "",
		createdBy: "",
		currency: "PHP",
		customerPoNo: "",
		dateFrom: "",
		dateTo: "",
		defaultAccount: "",
		description: "",
		discountAmount: ZeroMoneyAmount,
		donation: ZeroMoneyAmount,
		documentDate: record.documentDate,
		dueDate: today,
		ewtAmount: ZeroMoneyAmount,
		exchangeRate: "1.0000",
		expirationDate: today,
		grossAmount: record.amount.toFixed(2),
		invoiceNo: record.invoiceNo,
		joNo: "",
		lineEntries: [],
		name: record.customerName,
		netAmount: record.amount.toFixed(2),
		partnersClientCode: "",
		partnersClientName: "",
		projectCode: "",
		projectName: "",
		projectRef: "",
		recoupment: ZeroMoneyAmount,
		referenceNo: record.referenceNo,
		remarks: "",
		residentCustomerName: "",
		salesAssociate: "",
		sjNo: "",
		startDate: record.documentDate,
		status: record.status,
		teamAssigned: "",
		terms: "",
		transactionNo: record.transactionNo,
		vatAmount: ZeroMoneyAmount,
		wvatAmount: ZeroMoneyAmount,
	};
}

function cleanQueryParams(
	params: Record<string, number | string | null | undefined>,
) {
	return Object.fromEntries(
		Object.entries(params).filter(([, value]) => {
			if (value === undefined || value === null) return false;
			if (typeof value === "string" && value.trim() === "") return false;
			return true;
		}),
	);
}

function cleanOptional(value?: string | null) {
	const normalized = value?.trim() ?? "";

	return normalized || null;
}

function mapStatusFromApi(
	value: ServiceInvoiceResponseDtoStatus,
): ServiceInvoiceStatus {
	return StatusFromApi[value] ?? "Draft";
}

function mapStatusToApi(
	value: ServiceInvoiceStatus,
): UpdateServiceInvoiceStatusDto["status"] {
	return StatusToApi[value] ?? "DRAFT";
}

function toBoolean(value: string) {
	return value.trim().toLowerCase() === "true";
}

function toExchangeRate(value: number | string | null | undefined) {
	const numberValue = toNumber(value, 1);

	return numberValue > 0 ? numberValue : 1;
}

function toNumber(value: number | string | null | undefined, fallback = 0) {
	const numberValue =
		typeof value === "string" ? parseMoneyNumberInput(value) : Number(value);

	return Number.isFinite(numberValue) ? numberValue : fallback;
}
