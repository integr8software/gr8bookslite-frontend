import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { RevolvingFundActionModes } from "@gr8books/books/constants/cash-disbursement/revolving-fund/RevolvingFundConstants";
import { RevolvingFundActionPage } from "@gr8books/books/ui/cash-disbursement/revolving-fund/action/RevolvingFundActionPage";

const PageTitle = "View Revolving Fund";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashDisbursementRevolvingFundViewPage() {
  return <RevolvingFundActionPage mode={RevolvingFundActionModes.View} />;
}
