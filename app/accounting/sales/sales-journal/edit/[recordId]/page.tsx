import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { SalesJournalFormPage } from "@/app/src/products/accounting/ui/sales/sales-journal/action/SalesJournalFormPage";

const PageTitle = "Edit Sales Journal";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SalesSalesJournalEditPage() {
  return <SalesJournalFormPage />;
}


