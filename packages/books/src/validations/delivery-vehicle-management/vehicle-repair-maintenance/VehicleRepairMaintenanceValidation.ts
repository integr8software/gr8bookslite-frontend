import { VehicleRepairMaintenanceConfig } from "@gr8books/books/constants/delivery-vehicle-management/vehicle-repair-maintenance/VehicleRepairMaintenanceConstants";
import { validateDeliveryVehicleModuleRecord } from "@gr8books/books/validations/delivery-vehicle-management/DeliveryVehicleModuleValidation";

export function validateVehicleRepairMaintenance(values: Record<string, string>) {
  return validateDeliveryVehicleModuleRecord(VehicleRepairMaintenanceConfig.fields, values);
}

