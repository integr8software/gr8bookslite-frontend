import { getModuleRoute } from "@gr8books/frontend/products/books/data/navigation/ModuleCatalogData";
import { DefaultVisibleSalesQuotationColumnIds } from "@gr8books/frontend/products/books/constants/sales/sales-quotation/SalesQuotationConstants";

export const SalesOrderHref = getModuleRoute("SO");

export const SalesOrderTablePaginationStorageKey = "sales.sales-order";

export const DefaultVisibleSalesOrderColumnIds = DefaultVisibleSalesQuotationColumnIds;

export const SalesOrderStatusFilterOptions = [
  { label: "All statuses", value: "all" },
  { label: "Open", value: "Open" },
  { label: "For Approval", value: "For Approval" },
  { label: "Approved", value: "Approved" },
  { label: "Draft", value: "Draft" },
  { label: "Disapproved", value: "Disapproved" },
  { label: "Closed", value: "Closed" },
  { label: "Cancelled", value: "Cancelled" },
] as const;
