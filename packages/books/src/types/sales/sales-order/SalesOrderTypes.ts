import type {
	SalesQuotationFormErrors,
	SalesQuotationFormValues,
	SalesQuotationRecord,
} from "@gr8books/books/types/sales/sales-quotation/SalesQuotationTypes";

export type SalesOrderFormValues = SalesQuotationFormValues & {
	referenceNo: string;
};

export type SalesOrderRecord = SalesQuotationRecord & {
	referenceNo: string;
};

export type SalesOrderFormMode = "add" | "edit" | "view";

export type SalesOrderFormErrors = SalesQuotationFormErrors;
