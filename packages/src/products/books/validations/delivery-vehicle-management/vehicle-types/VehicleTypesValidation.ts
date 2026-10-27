import { VehicleTypesConfig } from "@gr8books/frontend/products/books/constants/delivery-vehicle-management/vehicle-types/VehicleTypesConstants";
import { validateDeliveryVehicleModuleRecord } from "@gr8books/frontend/products/books/validations/delivery-vehicle-management/DeliveryVehicleModuleValidation";

export function validateVehicleType(values: Record<string, string>) {
  return validateDeliveryVehicleModuleRecord(VehicleTypesConfig.fields, values);
}

