import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { PettyCashReplenishmentOverviewPage } from "@gr8books/books/ui/cash-disbursement/petty-cash-replenishment/overview/PettyCashReplenishmentOverviewPage";

const PageTitle = "Petty Cash Replenishment";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashDisbursementPettyCashReplenishmentPage() {
  return <PettyCashReplenishmentOverviewPage />;
}

