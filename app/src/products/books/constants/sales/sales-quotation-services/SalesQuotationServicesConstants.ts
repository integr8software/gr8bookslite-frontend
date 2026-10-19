import { SalesQuotationStatusOptions } from "@/app/src/products/books/constants/sales/sales-quotation/SalesQuotationConstants";

export const SalesQuotationServicesHref = "/books/sales/sales-quotation-services";
export const SalesQuotationServicesStorageKey = "gr8books.salesQuotationServices";
export const SalesQuotationServicesTablePaginationStorageKey = "sales.sales-quotation-services";
export const SalesQuotationServicesStatusFilterOptions = [
	{ label: "All statuses", value: "all" },
	...SalesQuotationStatusOptions.map((status) => ({ label: status, value: status })),
] as const;
