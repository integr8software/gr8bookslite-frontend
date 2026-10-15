import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { PettyCashReplenishmentOverviewPage } from "@/app/src/products/accounting/ui/cash-disbursement/petty-cash-replenishment/overview/PettyCashReplenishmentOverviewPage";

const PageTitle = "Petty Cash Replenishment";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashDisbursementPettyCashReplenishmentPage() {
  return <PettyCashReplenishmentOverviewPage />;
}

