import { MODULE_ROUTE_MAP } from "@gr8books/frontend/products/books/data/navigation/ModuleCatalogData";
import type { VisibilityState } from "@tanstack/react-table";
import type { ItemBundleTableColumnKey } from "@gr8books/frontend/products/books/types/item-management/item-bundles/ItemBundlesTypes";

export const ItemBundlesHref = MODULE_ROUTE_MAP.IB;

export const ItemBundlesFormId = "item-bundles-form";

export const ItemBundlesTablePaginationStorageKey =
	"maintenance.item-bundles.records";

export const ItemBundleStatusFilterOptions = [
	{ label: "All", value: "All" },
	{ label: "Active", value: "Active" },
	{ label: "Inactive", value: "Inactive" },
] as const;

export const ItemBundlesTableColumns: Array<
	| {
			key: ItemBundleTableColumnKey;
			label: string;
			className: string;
	  }
	| {
			id: "actions";
			label: string;
			className: string;
	  }
> = [
	{ key: "code", label: "Bundle Code", className: "w-[10%]" },
	{ key: "bundleItem", label: "Bundle Item", className: "w-[16%]" },
	{ key: "components", label: "Component Items", className: "w-[22%]" },
	{ key: "totalCost", label: "Total Cost", className: "w-[10%] text-right" },
	{
		key: "originalSelling",
		label: "Original Selling",
		className: "w-[10%] text-right",
	},
	{
		key: "bundlePrice",
		label: "Bundle Price",
		className: "w-[9%] text-right",
	},
	{ key: "savings", label: "Savings", className: "w-[8%] text-right" },
	{ key: "status", label: "Status", className: "w-[6%] text-center" },
	{ id: "actions", label: "Actions", className: "w-[9%] text-center" },
	{ key: "createdBy", label: "Created By", className: "w-[12%]" },
	{ key: "createdAt", label: "Created At", className: "w-[12%]" },
	{ key: "updatedBy", label: "Updated By", className: "w-[12%]" },
	{ key: "updatedAt", label: "Updated At", className: "w-[12%]" },
];

export const ItemBundlesDefaultColumnVisibility: VisibilityState = {
	createdBy: false,
	createdAt: false,
	updatedBy: false,
	updatedAt: false,
};
