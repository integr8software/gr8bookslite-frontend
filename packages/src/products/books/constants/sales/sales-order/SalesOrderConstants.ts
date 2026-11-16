import { getModuleRoute } from "@gr8books/frontend/products/books/data/navigation/ModuleCatalogData";

export const SalesOrderHref = getModuleRoute("SO");

export const SalesOrderApprovedStatus = "Approved" as const;

export const SalesOrderTablePaginationStorageKey = "sales.sales-order";

export const DefaultVisibleSalesOrderColumnIds = ["itemCode", "itemName", "quantity", "itemPrice", "netAmount"] as const;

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
