import { getModuleRoute } from "@gr8books/frontend/products/books/data/navigation/ModuleCatalogData";
import { MainModuleCatalogSearchItems } from "@gr8books/frontend/products/books/data/navigation/ModuleCatalogData";

export const SalesInvoiceModuleKey = "sales-sales-invoice";
export const SalesInvoiceModuleCode = "SI";
export const SalesInvoiceModule =
  MainModuleCatalogSearchItems.find(
    (item) => item.key === SalesInvoiceModuleKey,
  ) ?? null;

export const SalesInvoiceHref =
  SalesInvoiceModule?.href ?? getModuleRoute(SalesInvoiceModuleCode);
export const SalesInvoiceTitle = SalesInvoiceModule?.label ?? "Sales Invoice";

export const SalesInvoiceStatusFilterOptions = [
  { label: "All statuses", value: "all" },
  { label: "Draft", value: "Draft" },
  { label: "Active", value: "Active" },
  { label: "For Approval", value: "Pending" },
  { label: "Posted", value: "Posted" },
  { label: "Disapproved", value: "Disapproved" },
  { label: "Closed", value: "Closed" },
  { label: "Cancelled", value: "Cancelled" },
] as const;

export const SalesInvoiceStatusFilters = [
  "all",
  "Active",
  "Pending",
  "Draft",
  "Disapproved",
  "Posted",
  "Closed",
  "Cancelled",
] as const;

export const SalesInvoiceStatusValues = {
  Active: "Active",
  Approved: "Approved",
  Cancelled: "Cancelled",
  Closed: "Closed",
  Disapproved: "Disapproved",
  Draft: "Draft",
  Pending: "Pending",
  Posted: "Posted",
} as const;

export const SalesInvoiceTablePaginationStorageKey = SalesInvoiceModuleKey;
