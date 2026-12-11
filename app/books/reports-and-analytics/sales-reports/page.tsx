import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { SalesReportsReportPage } from "@gr8books/frontend/products/books/ui/reports-and-analytics/sales-reports/SalesReportsReportPage";

const PageTitle = "Sales Reports";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SalesReportsModulePage() {
  return <SalesReportsReportPage />;
}
