import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { TermsMaintenanceListPage } from "@gr8books/books/ui/financial-maintenance/terms-maintenance/TermsMaintenanceListPage";

const PageTitle = "Terms Maintenance";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function MaintenanceFinancialManagementTermsMaintenancePage() {
  return <TermsMaintenanceListPage />;
}
