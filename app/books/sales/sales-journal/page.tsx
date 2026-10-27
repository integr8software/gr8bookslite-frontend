import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { SalesJournalListPage } from "@gr8books/frontend/products/books/ui/sales/sales-journal/overview/SalesJournalListPage";

const PageTitle = "Sales Journal";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SalesSalesJournalPage() {
  return <SalesJournalListPage />;
}


