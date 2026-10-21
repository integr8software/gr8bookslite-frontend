import type { DeliveryVehicleModuleRecord } from "@gr8books/books/types/delivery-vehicle-management/DeliveryVehicleModuleTypes";

export type DeliveryVehicleRecord = DeliveryVehicleModuleRecord;
export type DeliveryVehicleFormValues = {
  plateNumber: string;
  vehicleType: string;
  baseWarehouse: string;
  deliveryStatus: string;
  ownership: string;
  registrationExpiry: string;
  insuranceExpiry: string;
  description: string;
};
