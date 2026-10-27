import { WarehouseStorageApiPath } from "@gr8books/frontend/products/books/constants/warehouse-management/warehouse-storage/WarehouseStorageConstants";
import type {
	WarehouseStorageFormValues,
	WarehouseStorageRecord,
} from "@gr8books/frontend/products/books/types/warehouse-management/warehouse-storage/WarehouseStorageTypes";

export { WarehouseStorageApiPath };

export async function fetchWarehouseStorage(): Promise<WarehouseStorageRecord[]> {
	return [];
}

export async function createWarehouseStorage(
	values: WarehouseStorageFormValues,
): Promise<WarehouseStorageRecord> {
	return toWarehouseStorageRecord(values);
}

export async function updateWarehouseStorage(
	record: WarehouseStorageRecord,
): Promise<WarehouseStorageRecord> {
	return record;
}

function toWarehouseStorageRecord(
	values: WarehouseStorageFormValues,
): WarehouseStorageRecord {
	return {
		aisle: values.aisle.trim(),
		binNo: values.binNo.trim(),
		id: `loc-${Date.now()}`,
		locationCode: values.locationCode.trim(),
		rackNo: values.rackNo.trim(),
		shelfNo: values.shelfNo.trim(),
		status: values.status,
		warehouseId: values.warehouseId,
		warehouseName: "",
		zone: values.zone.trim(),
	};
}
