import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { CreditMemoListPage } from "@gr8books/frontend/products/books/ui/general-journal/credit-memo/overview/CreditMemoListPage";

const PageTitle = "Credit Memo";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SalesCreditMemoPage() {
  return <CreditMemoListPage />;
}
