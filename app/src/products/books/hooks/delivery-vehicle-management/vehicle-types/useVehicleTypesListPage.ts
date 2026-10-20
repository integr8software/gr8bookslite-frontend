"use client";

import { VehicleTypesConfig } from "@/app/src/products/books/constants/delivery-vehicle-management/vehicle-types/VehicleTypesConstants";
import {
  createVehicleTypeRecord,
  VehicleTypesMockData,
} from "@/app/src/products/books/data/delivery-vehicle-management/vehicle-types/VehicleTypesData";
import { useDeliveryVehicleModuleListPage } from "@/app/src/products/books/hooks/delivery-vehicle-management/useDeliveryVehicleModuleListPage";
import { validateVehicleType } from "@/app/src/products/books/validations/delivery-vehicle-management/vehicle-types/VehicleTypesValidation";

export function useVehicleTypesListPage() {
  return useDeliveryVehicleModuleListPage({
    config: VehicleTypesConfig,
    createRecord: createVehicleTypeRecord,
    initialRecords: VehicleTypesMockData,
    validateRecord: validateVehicleType,
  });
}
