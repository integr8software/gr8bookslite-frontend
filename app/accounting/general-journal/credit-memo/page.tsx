import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { CreditMemoListPage } from "@/app/src/products/accounting/ui/general-journal/credit-memo/overview/CreditMemoListPage";

const PageTitle = "Credit Memo";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SalesCreditMemoPage() {
  return <CreditMemoListPage />;
}
