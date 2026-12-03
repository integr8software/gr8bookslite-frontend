import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { FundMaintenanceListPage } from "@gr8books/frontend/products/books/ui/financial-maintenance/fund-maintenance/FundMaintenanceListPage";

export const metadata: Metadata = {
  title: `Fund Maintenance | ${AppName}`,
  description: `Fund Maintenance for ${AppName}.`,
};

export default function Page() {
  return <FundMaintenanceListPage />;
}
