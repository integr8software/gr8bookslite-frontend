import type { SortingState, VisibilityState } from "@tanstack/react-table";
import { MODULE_ROUTE_MAP } from "@gr8books/frontend/products/books/data/navigation/ModuleCatalogData";

export const PriceListsHref = MODULE_ROUTE_MAP.PLS;

export const PriceListsTitle = "Item Price Lists";

export const PriceListsDescription =
  "Maintain pricing structures used on item records for different customer groups.";

export const PriceListsDrawerFormId = "price-lists-drawer-form";

export const PriceListsPaginationStorageKey = "maintenance.price-lists";

export const PriceListsTableColumns = [
  { key: "code", label: "Price List Code", className: "w-[15%]" },
  { key: "name", label: "Price List", className: "w-[28%]" },
  { key: "customerGroup", label: "Customer Group", className: "w-[27%]" },
  { key: "currencyCode", label: "Currency", className: "w-[10%] text-center" },
  { key: "status", label: "Status", className: "w-[8%] text-center" },
  { label: "Actions", className: "w-[12%] text-center" },
  { key: "createdBy", label: "Created By", className: "w-[12%]" },
  { key: "createdAt", label: "Created At", className: "w-[12%]" },
  { key: "updatedBy", label: "Updated By", className: "w-[12%]" },
  { key: "updatedAt", label: "Updated At", className: "w-[12%]" },
] as const;

export const PriceListsDefaultColumnVisibility: VisibilityState = {
  createdBy: false,
  createdAt: false,
  updatedBy: false,
  updatedAt: false,
};

export const PriceListsDefaultSorting: SortingState = [{ id: "name", desc: false }];
