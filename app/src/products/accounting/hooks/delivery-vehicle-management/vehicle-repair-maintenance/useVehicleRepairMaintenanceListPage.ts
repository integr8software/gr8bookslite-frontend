"use client";

import { VehicleRepairMaintenanceConfig } from "@/app/src/products/accounting/constants/delivery-vehicle-management/vehicle-repair-maintenance/VehicleRepairMaintenanceConstants";
import {
  createVehicleRepairMaintenanceRecord,
  VehicleRepairMaintenanceMockData,
} from "@/app/src/products/accounting/data/delivery-vehicle-management/vehicle-repair-maintenance/VehicleRepairMaintenanceData";
import { useDeliveryVehicleModuleListPage } from "@/app/src/products/accounting/hooks/delivery-vehicle-management/useDeliveryVehicleModuleListPage";
import { validateVehicleRepairMaintenance } from "@/app/src/products/accounting/validations/delivery-vehicle-management/vehicle-repair-maintenance/VehicleRepairMaintenanceValidation";

export function useVehicleRepairMaintenanceListPage() {
  return useDeliveryVehicleModuleListPage({
    config: VehicleRepairMaintenanceConfig,
    createRecord: createVehicleRepairMaintenanceRecord,
    initialRecords: VehicleRepairMaintenanceMockData,
    validateRecord: validateVehicleRepairMaintenance,
  });
}
