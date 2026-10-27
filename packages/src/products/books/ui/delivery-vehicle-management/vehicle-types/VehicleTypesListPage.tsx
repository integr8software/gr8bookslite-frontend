"use client";

import {
  VehicleTypesConfig,
  VehicleTypesTablePaginationStorageKey,
} from "@gr8books/frontend/products/books/constants/delivery-vehicle-management/vehicle-types/VehicleTypesConstants";
import {
  createVehicleTypeRecord,
  VehicleTypesMockData,
} from "@gr8books/frontend/products/books/data/delivery-vehicle-management/vehicle-types/VehicleTypesData";
import { validateVehicleType } from "@gr8books/frontend/products/books/validations/delivery-vehicle-management/vehicle-types/VehicleTypesValidation";
import { DeliveryVehicleModuleListPage } from "@gr8books/frontend/products/books/ui/delivery-vehicle-management/DeliveryVehicleModuleListPage";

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
