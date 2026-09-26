import type { Metadata } from "next";
import { AppName } from "@/app/src/constants/shared/app/AppConstants";
import { SalesReportsReportPage } from "@/app/src/ui/modules/reports/sales-reports/SalesReportsReportPage";

const PageTitle = "Sales Reports";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SalesReportsModulePage() {
  return <SalesReportsReportPage />;
}
