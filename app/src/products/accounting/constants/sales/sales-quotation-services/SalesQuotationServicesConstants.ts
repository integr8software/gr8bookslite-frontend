import { SalesQuotationStatusOptions } from "@/app/src/products/accounting/constants/sales/sales-quotation/SalesQuotationConstants";

export const SalesQuotationServicesHref = "/accounting/sales/sales-quotation-services";
export const SalesQuotationServicesStorageKey = "gr8books.salesQuotationServices";
export const SalesQuotationServicesTablePaginationStorageKey = "sales.sales-quotation-services";
export const SalesQuotationServicesStatusFilterOptions = [
	{ label: "All statuses", value: "all" },
	...SalesQuotationStatusOptions.map((status) => ({ label: status, value: status })),
] as const;
