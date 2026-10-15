import type { BillingInvoiceLineEntry } from "@/app/src/products/accounting/types/sales/billing-invoice/BillingInvoiceTypes";
import type { SalesQuotationFormValues } from "@/app/src/products/accounting/types/sales/sales-quotation/SalesQuotationTypes";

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
