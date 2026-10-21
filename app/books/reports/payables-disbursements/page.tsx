import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { PayablesDisbursementsReportPage } from "@gr8books/books/ui/reports/payables-disbursements/PayablesDisbursementsReportPage";

const PageTitle = "Payables & Disbursements";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function PayablesDisbursementsModulePage() {
  return <PayablesDisbursementsReportPage />;
}
