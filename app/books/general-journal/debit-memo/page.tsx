import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { DebitMemoListPage } from "@gr8books/books/ui/general-journal/debit-memo/overview/DebitMemoListPage";

const PageTitle = "Debit Memo";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SalesDebitMemoPage() {
  return <DebitMemoListPage />;
}
