import { createWarehouseModuleRows } from "@gr8books/books/data/warehouse-management/warehouses/WarehouseModuleData";
import type { WarehouseRecord } from "@gr8books/books/types/warehouse-management/warehouses/WarehouseTypes";

export function createWarehouseInventoryStockRows(warehouses: WarehouseRecord[]) {
	return createWarehouseModuleRows("stock-inquiry", warehouses);
}
