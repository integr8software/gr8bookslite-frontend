import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { SalesJournalFormPage } from "@gr8books/frontend/products/books/ui/sales/sales-journal/action/SalesJournalFormPage";

const PageTitle = "Add Sales Journal";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SalesSalesJournalAddPage() {
  return <SalesJournalFormPage />;
}


