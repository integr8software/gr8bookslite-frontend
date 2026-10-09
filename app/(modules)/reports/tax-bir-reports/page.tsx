import type { Metadata } from "next";
import { AppName } from "@/app/src/constants/shared/app/AppConstants";
import { TaxBirReportsReportPage } from "@/app/src/ui/modules/reports/tax-bir-reports/TaxBirReportsReportPage";

const PageTitle = "Tax & BIR Reports";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function TaxBirReportsModulePage() {
  return <TaxBirReportsReportPage />;
}
