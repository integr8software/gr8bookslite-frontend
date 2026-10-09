import type { Metadata } from "next";
import { AppName } from "@/app/src/constants/shared/app/AppConstants";
import { PayablesDisbursementsReportPage } from "@/app/src/ui/modules/reports/payables-disbursements/PayablesDisbursementsReportPage";

const PageTitle = "Payables & Disbursements";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function PayablesDisbursementsModulePage() {
  return <PayablesDisbursementsReportPage />;
}
