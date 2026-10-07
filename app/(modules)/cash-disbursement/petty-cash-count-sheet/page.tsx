import type { Metadata } from "next";
import { AppName } from "@/app/src/constants/shared/app/AppConstants";
import { PettyCashCountSheetOverviewPage } from "@/app/src/ui/modules/cash-disbursement/petty-cash-count-sheet/overview/PettyCashCountSheetOverviewPage";

const PageTitle = "Petty Cash Count Sheet";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} audit and fund reconciliation page for ${AppName}.`,
};

export default function CashDisbursementPettyCashCountSheetPage() {
  return <PettyCashCountSheetOverviewPage />;
}
