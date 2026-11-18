import type {
	SalesQuotationFormErrors,
	SalesQuotationFormValues,
	SalesQuotationRecord,
} from "@gr8books/frontend/products/books/types/sales/sales-quotation/SalesQuotationTypes";

export type SalesOrderFormValues = SalesQuotationFormValues & {
	contactNo: string;
	contactPerson: string;
	referenceNo: string;
	sourceQuotationId?: string;
};

export type SalesOrderRecord = SalesQuotationRecord & {
	hasPostedDeliveryReceipt?: boolean;
	contactNo: string;
	contactPerson: string;
	referenceNo: string;
	sourceQuotationId?: string;
};

export type SalesOrderFormMode = "add" | "edit" | "view";

export type SalesOrderFormErrors = SalesQuotationFormErrors;
