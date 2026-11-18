import { SalesQuotationStatusOptions } from "@gr8books/frontend/products/books/constants/sales/sales-quotation/SalesQuotationConstants";
import type { SalesQuotationStatus } from "@gr8books/frontend/products/books/types/sales/sales-quotation/SalesQuotationTypes";

export const SalesQuotationServicesHref = "/books/sales/sales-quotation-services";
export const SalesQuotationServicesApprovedStatus: SalesQuotationStatus = "Approved";
export const SalesQuotationServicesStorageKey = "gr8books.salesQuotationServices";
export const SalesQuotationServicesTablePaginationStorageKey = "sales.sales-quotation-services";
export const SalesQuotationServicesStatusFilterOptions = [
	{ label: "All statuses", value: "all" },
	...SalesQuotationStatusOptions.map((status) => ({ label: status, value: status })),
] as const;
