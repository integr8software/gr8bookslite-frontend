import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { CashFundReportsReportPage } from "@gr8books/books/ui/reports/cash-fund-reports/CashFundReportsReportPage";

const PageTitle = "Cash & Fund Reports";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashFundReportsModulePage() {
  return <CashFundReportsReportPage />;
}
