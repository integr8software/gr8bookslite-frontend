import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { CashAdvanceOverviewPage } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-advance/overview/CashAdvanceOverviewPage";

const PageTitle = "Cash Advance";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashDisbursementCashAdvancePage() {
  return <CashAdvanceOverviewPage />;
}


