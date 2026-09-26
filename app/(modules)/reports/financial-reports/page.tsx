import type { Metadata } from "next";
import { AppName } from "@/app/src/constants/shared/app/AppConstants";
import { FinancialReportsReportPage } from "@/app/src/ui/modules/reports/financial-reports/FinancialReportsReportPage";

const PageTitle = "Financial Reports";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function FinancialReportsModulePage() {
  return <FinancialReportsReportPage />;
}
