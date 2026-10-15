import { createWarehouseModuleRows } from "@/app/src/products/accounting/data/warehouse-management/warehouses/WarehouseModuleData";
import type { WarehouseRecord } from "@/app/src/products/accounting/types/warehouse-management/warehouses/WarehouseTypes";

export function createWarehouseInventoryStockRows(warehouses: WarehouseRecord[]) {
	return createWarehouseModuleRows("stock-inquiry", warehouses);
}
