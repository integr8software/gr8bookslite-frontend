import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { VehicleTypesListPage } from "@/app/src/products/accounting/ui/delivery-vehicle-management/vehicle-types/VehicleTypesListPage";

const PageTitle = "Vehicle Types";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function DeliveryVehicleManagementVehicleTypesPage() {
  return <VehicleTypesListPage />;
}
