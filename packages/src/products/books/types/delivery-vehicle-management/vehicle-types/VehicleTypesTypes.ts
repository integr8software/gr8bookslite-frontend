import type { DeliveryVehicleModuleRecord } from "@gr8books/frontend/products/books/types/delivery-vehicle-management/DeliveryVehicleModuleTypes";

export type VehicleTypeRecord = DeliveryVehicleModuleRecord;
export type VehicleTypeFormValues = {
  typeName: string;
  bodyType: string;
  maxPayload: string;
  cargoVolume: string;
  palletCapacity: string;
  handling: string;
  description: string;
};
