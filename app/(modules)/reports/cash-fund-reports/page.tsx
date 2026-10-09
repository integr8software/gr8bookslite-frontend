import type { Metadata } from "next";
import { AppName } from "@/app/src/constants/shared/app/AppConstants";
import { CashFundReportsReportPage } from "@/app/src/ui/modules/reports/cash-fund-reports/CashFundReportsReportPage";

const PageTitle = "Cash & Fund Reports";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashFundReportsModulePage() {
  return <CashFundReportsReportPage />;
}
