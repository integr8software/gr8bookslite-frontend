import type { Metadata } from "next";
import { AppName } from "@/app/src/constants/shared/app/AppConstants";
import { DebitMemoFormPage } from "@/app/src/ui/modules/general-journal/debit-memo/form/DebitMemoFormPage";

const PageTitle = "Edit Debit Memo";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function GeneralJournalDebitMemoEditPage() {
  return <DebitMemoFormPage />;
}
