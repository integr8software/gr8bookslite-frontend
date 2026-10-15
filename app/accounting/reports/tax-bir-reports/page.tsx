import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { TaxBirReportsReportPage } from "@/app/src/products/accounting/ui/reports/tax-bir-reports/TaxBirReportsReportPage";

const PageTitle = "Tax & BIR Reports";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function TaxBirReportsModulePage() {
  return <TaxBirReportsReportPage />;
}
