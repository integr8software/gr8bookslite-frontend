import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { ResponsibilityCenterListPage } from "@gr8books/books/ui/financial-maintenance/responsibility-center/ResponsibilityCenterListPage";

const PageTitle = "Responsibility Center";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function MaintenanceFinancialManagementResponsibilityCenterPage() {
  return <ResponsibilityCenterListPage />;
}
