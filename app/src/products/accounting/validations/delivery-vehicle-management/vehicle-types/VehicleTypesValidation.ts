import { VehicleTypesConfig } from "@/app/src/products/accounting/constants/delivery-vehicle-management/vehicle-types/VehicleTypesConstants";
import { validateDeliveryVehicleModuleRecord } from "@/app/src/products/accounting/validations/delivery-vehicle-management/DeliveryVehicleModuleValidation";

export function validateVehicleType(values: Record<string, string>) {
  return validateDeliveryVehicleModuleRecord(VehicleTypesConfig.fields, values);
}

