"use client";

import { VehicleTypesConfig } from "@gr8books/books/constants/delivery-vehicle-management/vehicle-types/VehicleTypesConstants";
import {
  createVehicleTypeRecord,
  VehicleTypesMockData,
} from "@gr8books/books/data/delivery-vehicle-management/vehicle-types/VehicleTypesData";
import { useDeliveryVehicleModuleListPage } from "@gr8books/books/hooks/delivery-vehicle-management/useDeliveryVehicleModuleListPage";
import { validateVehicleType } from "@gr8books/books/validations/delivery-vehicle-management/vehicle-types/VehicleTypesValidation";

export function useVehicleTypesListPage() {
  return useDeliveryVehicleModuleListPage({
    config: VehicleTypesConfig,
    createRecord: createVehicleTypeRecord,
    initialRecords: VehicleTypesMockData,
    validateRecord: validateVehicleType,
  });
}
