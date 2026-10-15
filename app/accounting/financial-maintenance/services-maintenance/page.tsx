import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { ServicesMaintenanceListPage } from "@/app/src/products/accounting/ui/financial-maintenance/services-maintenance/ServicesMaintenanceListPage";

const PageTitle = "Services Maintenance";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function MaintenanceServicesMaintenancePage() {
  return <ServicesMaintenanceListPage />;
}
