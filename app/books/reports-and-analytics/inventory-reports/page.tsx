import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { InventoryReportsReportPage } from "@gr8books/frontend/products/books/ui/reports-and-analytics/inventory-reports/InventoryReportsReportPage";

const PageTitle = "Inventory Reports";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function InventoryReportsModulePage() {
  return <InventoryReportsReportPage />;
}
