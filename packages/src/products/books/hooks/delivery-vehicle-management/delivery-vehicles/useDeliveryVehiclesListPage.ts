"use client";

import { DeliveryVehiclesConfig } from "@gr8books/frontend/products/books/constants/delivery-vehicle-management/delivery-vehicles/DeliveryVehiclesConstants";
import {
  createDeliveryVehicleRecord,
  DeliveryVehiclesMockData,
} from "@gr8books/frontend/products/books/data/delivery-vehicle-management/delivery-vehicles/DeliveryVehiclesData";
import { useDeliveryVehicleModuleListPage } from "@gr8books/frontend/products/books/hooks/delivery-vehicle-management/useDeliveryVehicleModuleListPage";
import { validateDeliveryVehicle } from "@gr8books/frontend/products/books/validations/delivery-vehicle-management/delivery-vehicles/DeliveryVehiclesValidation";

export function useDeliveryVehiclesListPage() {
  return useDeliveryVehicleModuleListPage({
    config: DeliveryVehiclesConfig,
    createRecord: createDeliveryVehicleRecord,
    initialRecords: DeliveryVehiclesMockData,
    validateRecord: validateDeliveryVehicle,
  });
}
