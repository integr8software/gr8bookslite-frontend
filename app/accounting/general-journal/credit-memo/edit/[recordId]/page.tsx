import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { CreditMemoFormPage } from "@/app/src/products/accounting/ui/general-journal/credit-memo/form/CreditMemoFormPage";

const PageTitle = "Edit Credit Memo";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function GeneralJournalCreditMemoEditPage() {
  return <CreditMemoFormPage />;
}
