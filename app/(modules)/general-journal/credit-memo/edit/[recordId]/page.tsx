import type { Metadata } from "next";
import { AppName } from "@/app/src/constants/shared/app/AppConstants";
import { CreditMemoFormPage } from "@/app/src/ui/modules/general-journal/credit-memo/form/CreditMemoFormPage";

const PageTitle = "Edit Credit Memo";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function GeneralJournalCreditMemoEditPage() {
  return <CreditMemoFormPage />;
}
