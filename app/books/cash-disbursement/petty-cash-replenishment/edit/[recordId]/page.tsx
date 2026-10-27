import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { PettyCashReplenishmentActionModes } from "@gr8books/frontend/products/books/constants/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentConstants";
import { PettyCashReplenishmentActionPage } from "@gr8books/frontend/products/books/ui/cash-disbursement/petty-cash-replenishment/action/PettyCashReplenishmentActionPage";

const PageTitle = "Edit Petty Cash Replenishment";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashDisbursementPettyCashReplenishmentEditPage() {
  return <PettyCashReplenishmentActionPage mode={PettyCashReplenishmentActionModes.Edit} />;
}

