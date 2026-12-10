import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { TaxBirReportsReportPage } from "@gr8books/frontend/products/books/ui/reports-and-analytics/tax-bir-reports/TaxBirReportsReportPage";

const PageTitle = "Tax & BIR Reports";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function TaxBirReportsModulePage() {
  return <TaxBirReportsReportPage />;
}
