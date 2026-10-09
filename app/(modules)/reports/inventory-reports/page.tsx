import type { Metadata } from "next";
import { AppName } from "@/app/src/constants/shared/app/AppConstants";
import { InventoryReportsReportPage } from "@/app/src/ui/modules/reports/inventory-reports/InventoryReportsReportPage";

const PageTitle = "Inventory Reports";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function InventoryReportsModulePage() {
  return <InventoryReportsReportPage />;
}
