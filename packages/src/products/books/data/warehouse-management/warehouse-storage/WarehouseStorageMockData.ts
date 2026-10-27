import type { WarehouseRecord } from "@gr8books/frontend/products/books/types/warehouse-management/warehouses/WarehouseTypes";
import { createWarehouseStorageLayoutMockWarehouses } from "@gr8books/frontend/products/books/data/warehouse-management/warehouse-storage/WarehouseStorageLayoutMockData";

export function createWarehouseStorageDemoWarehouses(warehouses: WarehouseRecord[]) {
  return createWarehouseStorageLayoutMockWarehouses(warehouses);
}
