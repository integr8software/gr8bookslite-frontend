"use client";

import {
  VehicleTypesConfig,
  VehicleTypesTablePaginationStorageKey,
} from "@/app/src/products/accounting/constants/delivery-vehicle-management/vehicle-types/VehicleTypesConstants";
import {
  createVehicleTypeRecord,
  VehicleTypesMockData,
} from "@/app/src/products/accounting/data/delivery-vehicle-management/vehicle-types/VehicleTypesData";
import { validateVehicleType } from "@/app/src/products/accounting/validations/delivery-vehicle-management/vehicle-types/VehicleTypesValidation";
import { DeliveryVehicleModuleListPage } from "@/app/src/products/accounting/ui/delivery-vehicle-management/DeliveryVehicleModuleListPage";

export function VehicleTypesListPage() {
  return (
    <DeliveryVehicleModuleListPage
      pageConfig={VehicleTypesConfig}
      paginationKey={VehicleTypesTablePaginationStorageKey}
      createRecord={createVehicleTypeRecord}
      initialRecords={VehicleTypesMockData}
      validateRecord={validateVehicleType}
    />
  );
}
