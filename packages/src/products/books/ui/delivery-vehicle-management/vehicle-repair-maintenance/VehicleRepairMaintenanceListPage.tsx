"use client";

import {
  VehicleRepairMaintenanceConfig,
  VehicleRepairMaintenanceTablePaginationStorageKey,
} from "@gr8books/frontend/products/books/constants/delivery-vehicle-management/vehicle-repair-maintenance/VehicleRepairMaintenanceConstants";
import {
  createVehicleRepairMaintenanceRecord,
  VehicleRepairMaintenanceMockData,
} from "@gr8books/frontend/products/books/data/delivery-vehicle-management/vehicle-repair-maintenance/VehicleRepairMaintenanceData";
import { validateVehicleRepairMaintenance } from "@gr8books/frontend/products/books/validations/delivery-vehicle-management/vehicle-repair-maintenance/VehicleRepairMaintenanceValidation";
import { DeliveryVehicleModuleListPage } from "@gr8books/frontend/products/books/ui/delivery-vehicle-management/DeliveryVehicleModuleListPage";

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
