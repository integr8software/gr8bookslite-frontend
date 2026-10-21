"use client";

import { DeliveryVehiclesConfig } from "@gr8books/books/constants/delivery-vehicle-management/delivery-vehicles/DeliveryVehiclesConstants";
import {
  createDeliveryVehicleRecord,
  DeliveryVehiclesMockData,
} from "@gr8books/books/data/delivery-vehicle-management/delivery-vehicles/DeliveryVehiclesData";
import { useDeliveryVehicleModuleListPage } from "@gr8books/books/hooks/delivery-vehicle-management/useDeliveryVehicleModuleListPage";
import { validateDeliveryVehicle } from "@gr8books/books/validations/delivery-vehicle-management/delivery-vehicles/DeliveryVehiclesValidation";

export function useDeliveryVehiclesListPage() {
  return useDeliveryVehicleModuleListPage({
    config: DeliveryVehiclesConfig,
    createRecord: createDeliveryVehicleRecord,
    initialRecords: DeliveryVehiclesMockData,
    validateRecord: validateDeliveryVehicle,
  });
}
