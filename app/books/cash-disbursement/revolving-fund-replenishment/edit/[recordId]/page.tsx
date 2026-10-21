import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { RevolvingFundReplenishmentActionModes } from "@gr8books/books/constants/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentConstants";
import { RevolvingFundReplenishmentActionPage } from "@gr8books/books/ui/cash-disbursement/revolving-fund-replenishment/action/RevolvingFundReplenishmentActionPage";

const PageTitle = "Edit Revolving Fund Replenishment";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashDisbursementRevolvingFundReplenishmentEditPage() {
  return <RevolvingFundReplenishmentActionPage mode={RevolvingFundReplenishmentActionModes.Edit} />;
}
