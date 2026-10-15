import { VehicleRepairMaintenanceConfig } from "@/app/src/products/accounting/constants/delivery-vehicle-management/vehicle-repair-maintenance/VehicleRepairMaintenanceConstants";
import { validateDeliveryVehicleModuleRecord } from "@/app/src/products/accounting/validations/delivery-vehicle-management/DeliveryVehicleModuleValidation";

export function validateVehicleRepairMaintenance(values: Record<string, string>) {
  return validateDeliveryVehicleModuleRecord(VehicleRepairMaintenanceConfig.fields, values);
}

