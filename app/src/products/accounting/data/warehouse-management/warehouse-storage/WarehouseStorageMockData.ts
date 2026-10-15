import type { WarehouseRecord } from "@/app/src/products/accounting/types/warehouse-management/warehouses/WarehouseTypes";
import { createWarehouseStorageLayoutMockWarehouses } from "@/app/src/products/accounting/data/warehouse-management/warehouse-storage/WarehouseStorageLayoutMockData";

export function createWarehouseStorageDemoWarehouses(warehouses: WarehouseRecord[]) {
  return createWarehouseStorageLayoutMockWarehouses(warehouses);
}
