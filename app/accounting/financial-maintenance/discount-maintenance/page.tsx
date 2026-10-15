import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { DiscountMaintenanceListPage } from "@/app/src/products/accounting/ui/financial-maintenance/discount-maintenance/DiscountMaintenanceListPage";

const PageTitle = "Discount Maintenance";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function MaintenanceFinancialManagementDiscountMaintenancePage() {
  return <DiscountMaintenanceListPage />;
}
