import { WarehouseInventoryStockApiPath } from "@gr8books/frontend/products/books/constants/warehouse-management/warehouse-inventory-stock/WarehouseInventoryStockConstants";
import { OrvalApiClient } from "@gr8books/frontend/shared/services/api/OrvalApiClient";

export { WarehouseInventoryStockApiPath };

export type WarehouseStockRecord = {
	id: string;
	warehouseId: string;
	warehouseCode: string;
	warehouseName: string;
	itemId: string;
	itemCode: string;
	itemName: string;
	category: string;
	uom: string;
	unitCost: number;
	onHand: number;
	openingQuantity: number;
	deliveredQuantity: number;
};

export type WarehouseStockResponse = {
	stocks: WarehouseStockRecord[];
	movements: Array<{ id: string; warehouseId: string; itemId: string; date: string; referenceNumber: string; quantityOut: number; balance: number }>;
	canEditOpening: boolean;
	itemOptions: Array<{ id: string; code: string; name: string }>;
};

export async function fetchWarehouseInventoryStock(): Promise<WarehouseStockResponse> {
	return OrvalApiClient<WarehouseStockResponse>({ url: WarehouseInventoryStockApiPath, method: "GET" });
}

export async function saveWarehouseStockOpening(input: { warehouseId: string; itemId: string; quantity: string }) {
	return OrvalApiClient<WarehouseStockResponse>({ url: `${WarehouseInventoryStockApiPath}/opening`, method: "PUT", data: input });
}
