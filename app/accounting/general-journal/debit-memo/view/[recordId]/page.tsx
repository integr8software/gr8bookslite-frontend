import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { DebitMemoFormPage } from "@/app/src/products/accounting/ui/general-journal/debit-memo/form/DebitMemoFormPage";

const PageTitle = "View Debit Memo";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function GeneralJournalDebitMemoViewPage() {
  return <DebitMemoFormPage />;
}
