import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { CashAndCheckReleaseListPage } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-and-check-release/CashAndCheckReleaseListPage";

const PageTitle = "Cash and Check Release";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashDisbursementCashAndCheckReleasePage() {
  return <CashAndCheckReleaseListPage />;
}
