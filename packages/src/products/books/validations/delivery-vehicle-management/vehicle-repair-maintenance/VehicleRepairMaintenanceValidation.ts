import { VehicleRepairMaintenanceConfig } from "@gr8books/frontend/products/books/constants/delivery-vehicle-management/vehicle-repair-maintenance/VehicleRepairMaintenanceConstants";
import { validateDeliveryVehicleModuleRecord } from "@gr8books/frontend/products/books/validations/delivery-vehicle-management/DeliveryVehicleModuleValidation";

export function validateVehicleRepairMaintenance(values: Record<string, string>) {
  return validateDeliveryVehicleModuleRecord(VehicleRepairMaintenanceConfig.fields, values);
}

