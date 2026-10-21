import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { SalesJournalFormPage } from "@gr8books/books/ui/sales/sales-journal/action/SalesJournalFormPage";

const PageTitle = "View Sales Journal";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SalesSalesJournalViewPage() {
  return <SalesJournalFormPage />;
}


