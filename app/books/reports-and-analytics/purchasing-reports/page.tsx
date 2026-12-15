import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { PurchasingReportsReportPage } from "@gr8books/frontend/products/books/ui/reports-and-analytics/purchasing-reports/PurchasingReportsReportPage";

const PageTitle = "Purchasing Reports";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function PurchasingReportsModulePage() {
  return <PurchasingReportsReportPage />;
}
