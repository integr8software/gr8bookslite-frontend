import { createWarehouseModuleRows } from "@/app/src/products/books/data/warehouse-management/warehouses/WarehouseModuleData";
import type { WarehouseRecord } from "@/app/src/products/books/types/warehouse-management/warehouses/WarehouseTypes";

export function createWarehouseInventoryStockRows(warehouses: WarehouseRecord[]) {
	return createWarehouseModuleRows("stock-inquiry", warehouses);
}
