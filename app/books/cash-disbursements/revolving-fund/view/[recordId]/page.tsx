import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { RevolvingFundActionModes } from "@gr8books/frontend/products/books/constants/cash-disbursements/revolving-fund/RevolvingFundConstants";
import { RevolvingFundActionPage } from "@gr8books/frontend/products/books/ui/cash-disbursements/revolving-fund/action/RevolvingFundActionPage";

const PageTitle = "View Revolving Fund";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashDisbursementRevolvingFundViewPage() {
  return <RevolvingFundActionPage mode={RevolvingFundActionModes.View} />;
}
