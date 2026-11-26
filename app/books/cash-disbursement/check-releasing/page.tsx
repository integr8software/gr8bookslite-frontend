import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { CheckReleasingListPage } from "@gr8books/frontend/products/books/ui/cash-disbursement/check-releasing/CheckReleasingListPage";

const PageTitle = "Check Releasing";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashDisbursementCheckReleasingPage() {
  return <CheckReleasingListPage />;
}
