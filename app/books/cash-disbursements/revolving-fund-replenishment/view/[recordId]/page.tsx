import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { RevolvingFundReplenishmentActionModes } from "@gr8books/frontend/products/books/constants/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentConstants";
import { RevolvingFundReplenishmentActionPage } from "@gr8books/frontend/products/books/ui/cash-disbursements/revolving-fund-replenishment/action/RevolvingFundReplenishmentActionPage";

const PageTitle = "View Revolving Fund Replenishment";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashDisbursementRevolvingFundReplenishmentViewPage() {
  return <RevolvingFundReplenishmentActionPage mode={RevolvingFundReplenishmentActionModes.View} />;
}
