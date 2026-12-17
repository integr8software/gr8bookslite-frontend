import { createDeliveryVehicleModuleRecord } from "@gr8books/frontend/products/books/data/delivery-vehicle-management/DeliveryVehicleModuleData";
import { DeliveryVehicleDefaultStatus } from "@gr8books/frontend/products/books/constants/delivery-vehicle-management/delivery-vehicles/DeliveryVehiclesConstants";
import type { DeliveryVehicleRecord } from "@gr8books/frontend/products/books/types/delivery-vehicle-management/delivery-vehicles/DeliveryVehiclesTypes";

export const DeliveryVehiclesMockData: DeliveryVehicleRecord[] = [];

export function createDeliveryVehicleRecord(values: Record<string, string>, status: string) {
  return createDeliveryVehicleModuleRecord("delivery-vehicles", "FLEET", values, status || DeliveryVehicleDefaultStatus);
}
