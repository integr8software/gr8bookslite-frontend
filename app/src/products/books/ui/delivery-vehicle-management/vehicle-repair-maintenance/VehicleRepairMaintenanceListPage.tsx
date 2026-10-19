"use client";

import {
  VehicleRepairMaintenanceConfig,
  VehicleRepairMaintenanceTablePaginationStorageKey,
} from "@/app/src/products/books/constants/delivery-vehicle-management/vehicle-repair-maintenance/VehicleRepairMaintenanceConstants";
import {
  createVehicleRepairMaintenanceRecord,
  VehicleRepairMaintenanceMockData,
} from "@/app/src/products/books/data/delivery-vehicle-management/vehicle-repair-maintenance/VehicleRepairMaintenanceData";
import { validateVehicleRepairMaintenance } from "@/app/src/products/books/validations/delivery-vehicle-management/vehicle-repair-maintenance/VehicleRepairMaintenanceValidation";
import { DeliveryVehicleModuleListPage } from "@/app/src/products/books/ui/delivery-vehicle-management/DeliveryVehicleModuleListPage";

export function VehicleRepairMaintenanceListPage() {
  return (
    <DeliveryVehicleModuleListPage
      pageConfig={VehicleRepairMaintenanceConfig}
      paginationKey={VehicleRepairMaintenanceTablePaginationStorageKey}
      createRecord={createVehicleRepairMaintenanceRecord}
      initialRecords={VehicleRepairMaintenanceMockData}
      validateRecord={validateVehicleRepairMaintenance}
    />
  );
}
