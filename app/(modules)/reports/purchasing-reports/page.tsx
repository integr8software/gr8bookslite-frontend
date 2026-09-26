import type { Metadata } from "next";
import { AppName } from "@/app/src/constants/shared/app/AppConstants";
import { PurchasingReportsReportPage } from "@/app/src/ui/modules/reports/purchasing-reports/PurchasingReportsReportPage";

const PageTitle = "Purchasing Reports";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function PurchasingReportsModulePage() {
  return <PurchasingReportsReportPage />;
}
