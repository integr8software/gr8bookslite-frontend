import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { PettyCashReplenishmentActionModes } from "@gr8books/books/constants/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentConstants";
import { PettyCashReplenishmentActionPage } from "@gr8books/books/ui/cash-disbursement/petty-cash-replenishment/action/PettyCashReplenishmentActionPage";

const PageTitle = "View Petty Cash Replenishment";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashDisbursementPettyCashReplenishmentViewPage() {
  return <PettyCashReplenishmentActionPage mode={PettyCashReplenishmentActionModes.View} />;
}

