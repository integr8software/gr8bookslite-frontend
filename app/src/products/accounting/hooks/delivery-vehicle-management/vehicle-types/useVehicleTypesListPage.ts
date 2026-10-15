"use client";

import { VehicleTypesConfig } from "@/app/src/products/accounting/constants/delivery-vehicle-management/vehicle-types/VehicleTypesConstants";
import {
  createVehicleTypeRecord,
  VehicleTypesMockData,
} from "@/app/src/products/accounting/data/delivery-vehicle-management/vehicle-types/VehicleTypesData";
import { useDeliveryVehicleModuleListPage } from "@/app/src/products/accounting/hooks/delivery-vehicle-management/useDeliveryVehicleModuleListPage";
import { validateVehicleType } from "@/app/src/products/accounting/validations/delivery-vehicle-management/vehicle-types/VehicleTypesValidation";

export function useVehicleTypesListPage() {
  return useDeliveryVehicleModuleListPage({
    config: VehicleTypesConfig,
    createRecord: createVehicleTypeRecord,
    initialRecords: VehicleTypesMockData,
    validateRecord: validateVehicleType,
  });
}
