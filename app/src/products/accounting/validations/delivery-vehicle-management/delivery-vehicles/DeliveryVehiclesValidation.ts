import { DeliveryVehiclesConfig } from "@/app/src/products/accounting/constants/delivery-vehicle-management/delivery-vehicles/DeliveryVehiclesConstants";
import { validateDeliveryVehicleModuleRecord } from "@/app/src/products/accounting/validations/delivery-vehicle-management/DeliveryVehicleModuleValidation";

export function validateDeliveryVehicle(values: Record<string, string>) {
  return validateDeliveryVehicleModuleRecord(DeliveryVehiclesConfig.fields, values);
}

