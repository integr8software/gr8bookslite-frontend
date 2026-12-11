import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { RevolvingFundReplenishmentOverviewPage } from "@gr8books/frontend/products/books/ui/cash-disbursements/revolving-fund-replenishment/overview/RevolvingFundReplenishmentOverviewPage";

const PageTitle = "Revolving Fund Replenishment";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashDisbursementRevolvingFundReplenishmentPage() {
  return <RevolvingFundReplenishmentOverviewPage />;
}
