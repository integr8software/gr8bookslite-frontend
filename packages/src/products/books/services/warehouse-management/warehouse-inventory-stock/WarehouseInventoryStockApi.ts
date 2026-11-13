import { warehouseStockControllerFindAllV1, warehouseStockControllerSaveOpeningV1 } from "@gr8books/frontend/shared/generated/api/warehouse-stock/warehouse-stock";
import type { WarehouseStockResponseDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";

export type WarehouseStockRecord = WarehouseStockResponseDto["stocks"][number];
export type WarehouseStockResponse = WarehouseStockResponseDto;

export async function fetchWarehouseInventoryStock(): Promise<WarehouseStockResponse> {
	return warehouseStockControllerFindAllV1();
}

export async function saveWarehouseStockOpening(input: { warehouseId: string; itemId: string; quantity: string }) {
	return warehouseStockControllerSaveOpeningV1(input);
}
