import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { ServicesListPage } from "@gr8books/frontend/products/books/ui/financial-setup/services/ServicesListPage";

const PageTitle = "Services";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function MaintenanceServicesPage() {
  return <ServicesListPage />;
}
