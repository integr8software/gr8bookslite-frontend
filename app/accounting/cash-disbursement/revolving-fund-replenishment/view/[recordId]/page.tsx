import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { RevolvingFundReplenishmentActionModes } from "@/app/src/products/accounting/constants/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentConstants";
import { RevolvingFundReplenishmentActionPage } from "@/app/src/products/accounting/ui/cash-disbursement/revolving-fund-replenishment/action/RevolvingFundReplenishmentActionPage";

const PageTitle = "View Revolving Fund Replenishment";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashDisbursementRevolvingFundReplenishmentViewPage() {
  return <RevolvingFundReplenishmentActionPage mode={RevolvingFundReplenishmentActionModes.View} />;
}
