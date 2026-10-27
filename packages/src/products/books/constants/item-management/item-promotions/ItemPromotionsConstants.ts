import { MODULE_ROUTE_MAP } from "@gr8books/frontend/products/books/data/navigation/ModuleCatalogData";
import type { VisibilityState } from "@tanstack/react-table";
import type {
	ItemPromotionTableColumnKey,
	ItemPromotionType,
} from "@gr8books/frontend/products/books/types/item-management/item-promotions/ItemPromotionsTypes";

export const ItemPromotionsHref = MODULE_ROUTE_MAP.IPR;

export const ItemPromotionsFormId = "item-promotions-form";

export const ItemPromotionsTablePaginationStorageKey =
	"maintenance.item-promotions.records";

export const ItemPromotionTypeOptions = [
	"Percentage Discount",
	"Fixed Discount",
	"Bundle Discount",
	"Buy 1 Take 1",
] as const satisfies readonly ItemPromotionType[];

export const ItemPromotionStatusFilterOptions = [
	{ label: "All", value: "All" },
	{ label: "Active", value: "Active" },
	{ label: "Inactive", value: "Inactive" },
] as const;

export const ItemPromotionsTableColumns: Array<
	| {
			key: ItemPromotionTableColumnKey;
			label: string;
			className: string;
	  }
	| {
			id: "actions";
			label: string;
			className: string;
	  }
> = [
	{ key: "code", label: "Promotion Code", className: "w-[9%]" },
	{ key: "name", label: "Promotion", className: "w-[18%]" },
	{ key: "type", label: "Type", className: "w-[13%]" },
	{ key: "item", label: "Item", className: "w-[14%]" },
	{ key: "valueLabel", label: "Value", className: "w-[9%]" },
	{
		key: "discountMaintenanceRule",
		label: "Discount Maintenance",
		className: "w-[14%]",
	},
	{ key: "validity", label: "Validity", className: "w-[16%]" },
	{ key: "status", label: "Status", className: "w-[7%] text-center" },
	{ key: "createdBy", label: "Created By", className: "w-[10%]" },
	{ key: "createdAt", label: "Date Created", className: "w-[11%]" },
	{ key: "updatedBy", label: "Updated By", className: "w-[10%]" },
	{ key: "updatedAt", label: "Date Modified", className: "w-[11%]" },
	{ id: "actions", label: "Actions", className: "w-[9%] text-center" },
];

export const ItemPromotionsDefaultColumnVisibility: VisibilityState = {
	code: false,
	createdBy: false,
	createdAt: false,
	updatedBy: false,
	updatedAt: false,
};
