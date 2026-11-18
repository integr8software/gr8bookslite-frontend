import type { SalesQuotationServicesRecord } from "@gr8books/frontend/products/books/types/sales/sales-quotation-services/SalesQuotationServicesTypes";
import type { SalesQuotationStatus } from "@gr8books/frontend/products/books/types/sales/sales-quotation/SalesQuotationTypes";
import { OrvalApiClient } from "@gr8books/frontend/shared/services/api/OrvalApiClient";

type ApiServiceQuotation = Partial<SalesQuotationServicesRecord> & Record<string, unknown> & { id: string | number; branchUnitId: number };

export async function fetchSalesQuotationServices() {
	const response = await OrvalApiClient<{ quotations: ApiServiceQuotation[] }>({ url: "/sales/service-quotation", method: "GET" });
	return response.quotations.map(normalizeServiceQuotation);
}

export async function fetchSalesQuotationServicesById(id: string) {
	const response = await OrvalApiClient<{ quotation: ApiServiceQuotation }>({ url: `/sales/service-quotation/${encodeURIComponent(id)}`, method: "GET" });
	return normalizeServiceQuotation(response.quotation);
}

export async function createSalesQuotationServices(record: SalesQuotationServicesRecord, branchUnitId: number) {
	const response = await OrvalApiClient<{ quotation: ApiServiceQuotation }>({
		url: "/sales/service-quotation",
		method: "POST",
		data: createSavePayload(record, branchUnitId),
	});
	return normalizeServiceQuotation(response.quotation);
}

export async function updateSalesQuotationServices(record: SalesQuotationServicesRecord, branchUnitId: number) {
	const response = await OrvalApiClient<{ quotation: ApiServiceQuotation }>({
		url: `/sales/service-quotation/${encodeURIComponent(record.id)}`,
		method: "PATCH",
		data: createSavePayload(record, branchUnitId),
	});
	return normalizeServiceQuotation(response.quotation);
}

function createSavePayload(record: SalesQuotationServicesRecord, branchUnitId: number) {
	return {
		branchUnitId,
		transactionNo: record.formValues.transNo,
		customerName: record.formValues.partyName || "Customer",
		quotationDate: record.formValues.prDate,
		grossAmount: record.amount,
		formValues: { ...record.formValues, lineEntries: record.lineEntries },
	};
}

function normalizeServiceQuotation(record: ApiServiceQuotation): SalesQuotationServicesRecord {
	const rawRecord = record as Record<string, unknown>;
	const sourceValues = (rawRecord.formValues && typeof rawRecord.formValues === "object" ? rawRecord.formValues : rawRecord) as Record<string, unknown>;
	const formValues = sourceValues as SalesQuotationServicesRecord["formValues"] & { lineEntries?: SalesQuotationServicesRecord["lineEntries"] };
	return {
		id: String(record.id),
		amount: Number(rawRecord.amount ?? rawRecord.grossAmount ?? 0),
		formValues: {
			...formValues,
			transNo: String(sourceValues.transNo ?? ""),
			partyName: String(sourceValues.partyName ?? ""),
			partyCode: String(sourceValues.partyCode ?? ""),
			prDate: String(sourceValues.prDate ?? "").slice(0, 10),
			status: normalizeStatus(sourceValues.status),
		},
		lineEntries: Array.isArray(rawRecord.lineEntries) ? rawRecord.lineEntries as SalesQuotationServicesRecord["lineEntries"] : formValues.lineEntries ?? [],
	};
}

function normalizeStatus(status: unknown): SalesQuotationStatus {
	const validStatuses: SalesQuotationStatus[] = ["Draft", "Open", "For Approval", "Approved", "Disapproved", "Closed", "Cancelled"];
	return validStatuses.includes(status as SalesQuotationStatus) ? status as SalesQuotationStatus : "Draft";
}
