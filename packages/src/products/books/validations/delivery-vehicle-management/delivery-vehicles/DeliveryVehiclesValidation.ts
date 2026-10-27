import { DeliveryVehiclesConfig } from "@gr8books/frontend/products/books/constants/delivery-vehicle-management/delivery-vehicles/DeliveryVehiclesConstants";
import { validateDeliveryVehicleModuleRecord } from "@gr8books/frontend/products/books/validations/delivery-vehicle-management/DeliveryVehicleModuleValidation";

export function validateDeliveryVehicle(values: Record<string, string>) {
  return validateDeliveryVehicleModuleRecord(DeliveryVehiclesConfig.fields, values);
}

