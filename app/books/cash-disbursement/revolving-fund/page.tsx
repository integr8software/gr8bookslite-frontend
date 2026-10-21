import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { RevolvingFundOverviewPage } from "@gr8books/books/ui/cash-disbursement/revolving-fund/overview/RevolvingFundOverviewPage";

const PageTitle = "Revolving Fund";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashDisbursementRevolvingFundPage() {
  return <RevolvingFundOverviewPage />;
}
