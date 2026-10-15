import {
	createSalesQuotationFormValues,
	createSalesQuotationId,
} from "@/app/src/products/accounting/data/sales/sales-quotation/SalesQuotationData";
import type {
	SalesOrderFormValues,
	SalesOrderRecord,
} from "@/app/src/products/accounting/types/sales/sales-order/SalesOrderTypes";

export function createSalesOrderFormValues(
	record?: SalesOrderRecord,
): SalesOrderFormValues {
	return {
		...createSalesQuotationFormValues(record),
		contactNo: record?.contactNo ?? "",
		contactPerson: record?.contactPerson ?? "",
		referenceNo: record?.referenceNo ?? "",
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
