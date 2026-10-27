"use client";

import { VehicleRepairMaintenanceConfig } from "@gr8books/frontend/products/books/constants/delivery-vehicle-management/vehicle-repair-maintenance/VehicleRepairMaintenanceConstants";
import {
  createVehicleRepairMaintenanceRecord,
  VehicleRepairMaintenanceMockData,
} from "@gr8books/frontend/products/books/data/delivery-vehicle-management/vehicle-repair-maintenance/VehicleRepairMaintenanceData";
import { useDeliveryVehicleModuleListPage } from "@gr8books/frontend/products/books/hooks/delivery-vehicle-management/useDeliveryVehicleModuleListPage";
import { validateVehicleRepairMaintenance } from "@gr8books/frontend/products/books/validations/delivery-vehicle-management/vehicle-repair-maintenance/VehicleRepairMaintenanceValidation";

export function useVehicleRepairMaintenanceListPage() {
  return useDeliveryVehicleModuleListPage({
    config: VehicleRepairMaintenanceConfig,
    createRecord: createVehicleRepairMaintenanceRecord,
    initialRecords: VehicleRepairMaintenanceMockData,
    validateRecord: validateVehicleRepairMaintenance,
  });
}
