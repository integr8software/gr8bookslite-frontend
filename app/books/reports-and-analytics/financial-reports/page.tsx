import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { FinancialReportsReportPage } from "@gr8books/frontend/products/books/ui/reports-and-analytics/financial-reports/FinancialReportsReportPage";

const PageTitle = "Financial Reports";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function FinancialReportsModulePage() {
  return <FinancialReportsReportPage />;
}
