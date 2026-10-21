import { DeliveryVehiclesConfig } from "@gr8books/books/constants/delivery-vehicle-management/delivery-vehicles/DeliveryVehiclesConstants";
import { validateDeliveryVehicleModuleRecord } from "@gr8books/books/validations/delivery-vehicle-management/DeliveryVehicleModuleValidation";

export function validateDeliveryVehicle(values: Record<string, string>) {
  return validateDeliveryVehicleModuleRecord(DeliveryVehiclesConfig.fields, values);
}

