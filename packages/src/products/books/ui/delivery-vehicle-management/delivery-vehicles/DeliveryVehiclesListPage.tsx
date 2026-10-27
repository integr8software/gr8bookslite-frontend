"use client";

import { DeliveryVehiclesTablePaginationStorageKey } from "@gr8books/frontend/products/books/constants/delivery-vehicle-management/delivery-vehicles/DeliveryVehiclesConstants";
import { useDeliveryVehiclesListPage } from "@gr8books/frontend/products/books/hooks/delivery-vehicle-management/delivery-vehicles/useDeliveryVehiclesListPage";
import { DeliveryVehicleModuleListView } from "@gr8books/frontend/products/books/ui/delivery-vehicle-management/DeliveryVehicleModuleListPage";

export function DeliveryVehiclesListPage() {
  const page = useDeliveryVehiclesListPage();

  return <DeliveryVehicleModuleListView page={page} paginationKey={DeliveryVehiclesTablePaginationStorageKey} />;
}
