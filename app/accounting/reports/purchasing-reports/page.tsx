import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { PurchasingReportsReportPage } from "@/app/src/products/accounting/ui/reports/purchasing-reports/PurchasingReportsReportPage";

const PageTitle = "Purchasing Reports";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function PurchasingReportsModulePage() {
  return <PurchasingReportsReportPage />;
}
