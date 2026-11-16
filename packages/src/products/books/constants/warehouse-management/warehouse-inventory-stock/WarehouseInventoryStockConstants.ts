import { MODULE_ROUTE_MAP } from "@gr8books/frontend/products/books/data/navigation/ModuleCatalogData";
import type { WarehouseModuleRecord } from "@gr8books/frontend/products/books/types/warehouse-management/warehouses/WarehouseModuleTypes";
import type { ModuleTableExportColumn } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableExportButton";

export const WarehouseInventoryStockHref = MODULE_ROUTE_MAP.WSI;

export const WarehouseInventoryStockApiPath = "/inventory/warehouse-stock";

export const WarehouseInventoryStockTitle = "Warehouse Inventory Stock";

export const WarehouseInventoryStockDescription =
	"Review opening stock by item and warehouse, and quantities delivered through posted Delivery Receipts.";

export const WarehouseInventoryStockActionLabel = "Refresh Inquiry";

export const WarehouseInventoryStockTableHeaders = [
	"Warehouse",
	"Item",
	"Category",
	"UOM",
	"On Hand",
	"Delivered",
	"Opening Qty",
	"Inventory Value",
	"Lot No.",
	"Serial No.",
	"Storage Location",
] as const;

export const WarehouseInventoryStockTableColumns = [
	{ id: "warehouse", label: "Warehouse", valueIndex: 0, className: "w-[14rem]" },
	{ id: "item", label: "Item", valueIndex: 1, className: "w-[16rem]" },
	{ id: "category", label: "Category", valueIndex: 2, className: "w-[11rem]" },
	{ id: "uom", label: "UOM", valueIndex: 3, className: "w-[8rem]" },
	{ id: "onHand", label: "On Hand", valueIndex: 4, className: "w-[9rem]" },
	{ id: "delivered", label: "Delivered", valueIndex: 5, className: "w-[9rem]" },
	{ id: "opening", label: "Opening Qty", valueIndex: 6, className: "w-[9rem]" },
	{
		id: "inventoryValue",
		label: "Inventory Value",
		valueIndex: 7,
		className: "w-[12rem]",
	},
	{ id: "lotNumber", label: "Lot No.", valueIndex: 8, className: "w-[12rem]" },
	{ id: "serialNumber", label: "Serial No.", valueIndex: 9, className: "w-[12rem]" },
	{
		id: "storageLocation",
		label: "Storage Location",
		valueIndex: 10,
		className: "w-[15rem]",
	},
	{ id: "actions", label: "Actions", className: "w-[9rem] text-center" },
] as const;

export const WarehouseInventoryStockExportColumns: ModuleTableExportColumn<WarehouseModuleRecord>[] =
	WarehouseInventoryStockTableColumns.flatMap((column) =>
		"valueIndex" in column
			? [
					{
						header: column.label,
						id: column.id,
						value: (row) => row.values[column.valueIndex] ?? "",
					},
				]
			: [],
	);

export function getWarehouseInventoryStockTableMinWidthClassName(
	visibleColumnCount: number,
) {
	if (visibleColumnCount >= 10) return "min-w-[136rem]";
	if (visibleColumnCount === 9) return "min-w-[122rem]";
	if (visibleColumnCount === 8) return "min-w-[108rem]";
	if (visibleColumnCount === 7) return "min-w-[94rem]";
	if (visibleColumnCount === 6) return "min-w-[80rem]";
	return "min-w-[64rem]";
}

export const WarehouseInventoryStockPaginationStorageKey =
	"warehouse-management.warehouse-inventory-stock";
