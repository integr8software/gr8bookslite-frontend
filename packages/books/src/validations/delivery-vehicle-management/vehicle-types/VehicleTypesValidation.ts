import { VehicleTypesConfig } from "@gr8books/books/constants/delivery-vehicle-management/vehicle-types/VehicleTypesConstants";
import { validateDeliveryVehicleModuleRecord } from "@gr8books/books/validations/delivery-vehicle-management/DeliveryVehicleModuleValidation";

export function validateVehicleType(values: Record<string, string>) {
  return validateDeliveryVehicleModuleRecord(VehicleTypesConfig.fields, values);
}

