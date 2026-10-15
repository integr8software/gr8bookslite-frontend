"use client";

import { DeliveryVehiclesTablePaginationStorageKey } from "@/app/src/products/accounting/constants/delivery-vehicle-management/delivery-vehicles/DeliveryVehiclesConstants";
import { useDeliveryVehiclesListPage } from "@/app/src/products/accounting/hooks/delivery-vehicle-management/delivery-vehicles/useDeliveryVehiclesListPage";
import { DeliveryVehicleModuleListView } from "@/app/src/products/accounting/ui/delivery-vehicle-management/DeliveryVehicleModuleListPage";

export function DeliveryVehiclesListPage() {
  const page = useDeliveryVehiclesListPage();

  return <DeliveryVehicleModuleListView page={page} paginationKey={DeliveryVehiclesTablePaginationStorageKey} />;
}
