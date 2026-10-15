import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { CountSheetOverviewPage } from "@/app/src/products/accounting/ui/cash-disbursement/count-sheet/overview/CountSheetOverviewPage";

const PageTitle = "Count Sheet";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashDisbursementCountSheetPage() {
  return <CountSheetOverviewPage />;
}
