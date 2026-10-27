import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { DebitMemoFormPage } from "@gr8books/frontend/products/books/ui/general-journal/debit-memo/form/DebitMemoFormPage";

const PageTitle = "Edit Debit Memo";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function GeneralJournalDebitMemoEditPage() {
  return <DebitMemoFormPage />;
}
