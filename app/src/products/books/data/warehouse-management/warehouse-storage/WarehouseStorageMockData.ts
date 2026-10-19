import type { WarehouseRecord } from "@/app/src/products/books/types/warehouse-management/warehouses/WarehouseTypes";
import { createWarehouseStorageLayoutMockWarehouses } from "@/app/src/products/books/data/warehouse-management/warehouse-storage/WarehouseStorageLayoutMockData";

export function createWarehouseStorageDemoWarehouses(warehouses: WarehouseRecord[]) {
  return createWarehouseStorageLayoutMockWarehouses(warehouses);
}
