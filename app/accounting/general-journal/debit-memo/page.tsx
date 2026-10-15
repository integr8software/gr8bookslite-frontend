import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { DebitMemoListPage } from "@/app/src/products/accounting/ui/general-journal/debit-memo/overview/DebitMemoListPage";

const PageTitle = "Debit Memo";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SalesDebitMemoPage() {
  return <DebitMemoListPage />;
}
