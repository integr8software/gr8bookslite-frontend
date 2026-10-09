import type { Metadata } from "next";
import { AppName } from "@/app/src/constants/shared/app/AppConstants";
import { CountSheetReportDetailPage } from "@/app/src/ui/modules/cash-disbursement/count-sheet/overview/CountSheetReportDetailPage";

const PageTitle = "View Count Sheet";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashDisbursementCountSheetViewPage() {
  return <CountSheetReportDetailPage />;
}
