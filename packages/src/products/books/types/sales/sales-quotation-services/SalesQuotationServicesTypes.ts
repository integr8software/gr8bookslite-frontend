import type { BillingInvoiceLineEntry } from "@gr8books/frontend/products/books/types/sales/billing-invoice/BillingInvoiceTypes";
import type { SalesQuotationFormValues } from "@gr8books/frontend/products/books/types/sales/sales-quotation/SalesQuotationTypes";

export type SalesQuotationServicesFormValues = SalesQuotationFormValues & {
	contactNo: string;
	contactPerson: string;
	referenceNo: string;
};

export type SalesQuotationServicesRecord = {
	id: string;
	amount: number;
	formValues: SalesQuotationServicesFormValues;
	lineEntries: BillingInvoiceLineEntry[];
};
