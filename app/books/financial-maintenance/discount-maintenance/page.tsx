import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { DiscountMaintenanceListPage } from "@gr8books/frontend/products/books/ui/financial-maintenance/discount-maintenance/DiscountMaintenanceListPage";

const PageTitle = "Discount Maintenance";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function MaintenanceFinancialManagementDiscountMaintenancePage() {
  return <DiscountMaintenanceListPage />;
}
