import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { InventoryReportsReportPage } from "@gr8books/books/ui/reports/inventory-reports/InventoryReportsReportPage";

const PageTitle = "Inventory Reports";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function InventoryReportsModulePage() {
  return <InventoryReportsReportPage />;
}
