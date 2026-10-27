import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { CreditMemoFormPage } from "@gr8books/frontend/products/books/ui/general-journal/credit-memo/form/CreditMemoFormPage";

const PageTitle = "Edit Credit Memo";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function GeneralJournalCreditMemoEditPage() {
  return <CreditMemoFormPage />;
}
