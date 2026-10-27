import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { ServicesMaintenanceListPage } from "@gr8books/frontend/products/books/ui/financial-maintenance/services-maintenance/ServicesMaintenanceListPage";

const PageTitle = "Services Maintenance";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function MaintenanceServicesMaintenancePage() {
  return <ServicesMaintenanceListPage />;
}
