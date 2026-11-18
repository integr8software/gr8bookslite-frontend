import {
	createSalesQuotationFormValues,
	createSalesQuotationId,
} from "@gr8books/frontend/products/books/data/sales/sales-quotation/SalesQuotationData";
import type {
	SalesOrderFormValues,
	SalesOrderRecord,
} from "@gr8books/frontend/products/books/types/sales/sales-order/SalesOrderTypes";

export function createSalesOrderFormValues(
	record?: SalesOrderRecord,
): SalesOrderFormValues {
	return {
		...createSalesQuotationFormValues(record),
		contactNo: record?.contactNo ?? "",
		contactPerson: record?.contactPerson ?? "",
		referenceNo: record?.referenceNo ?? "",
		sourceQuotationId: record?.sourceQuotationId ?? "",
		transNo: record?.transNo ?? "",
		status: record?.status ?? "Draft",
	};
}

export function createSalesOrderRecord(
	values: SalesOrderFormValues,
	id = createSalesQuotationId("so"),
): SalesOrderRecord {
	return { ...values, id };
}
