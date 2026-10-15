"use client";

import { DeliveryVehiclesConfig } from "@/app/src/products/accounting/constants/delivery-vehicle-management/delivery-vehicles/DeliveryVehiclesConstants";
import {
  createDeliveryVehicleRecord,
  DeliveryVehiclesMockData,
} from "@/app/src/products/accounting/data/delivery-vehicle-management/delivery-vehicles/DeliveryVehiclesData";
import { useDeliveryVehicleModuleListPage } from "@/app/src/products/accounting/hooks/delivery-vehicle-management/useDeliveryVehicleModuleListPage";
import { validateDeliveryVehicle } from "@/app/src/products/accounting/validations/delivery-vehicle-management/delivery-vehicles/DeliveryVehiclesValidation";

export function useDeliveryVehiclesListPage() {
  return useDeliveryVehicleModuleListPage({
    config: DeliveryVehiclesConfig,
    createRecord: createDeliveryVehicleRecord,
    initialRecords: DeliveryVehiclesMockData,
    validateRecord: validateDeliveryVehicle,
  });
}
