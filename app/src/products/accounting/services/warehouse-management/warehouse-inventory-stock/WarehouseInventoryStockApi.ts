import { WarehouseInventoryStockApiPath } from "@/app/src/products/accounting/constants/warehouse-management/warehouse-inventory-stock/WarehouseInventoryStockConstants";
import type { WarehouseInventoryStockItem } from "@/app/src/products/accounting/types/warehouse-management/warehouse-inventory-stock/WarehouseInventoryStockTypes";

export { WarehouseInventoryStockApiPath };

export async function fetchWarehouseInventoryStock(): Promise<WarehouseInventoryStockItem[]> {
	return [];
}
