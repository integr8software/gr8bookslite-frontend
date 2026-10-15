import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { SalesJournalListPage } from "@/app/src/products/accounting/ui/sales/sales-journal/overview/SalesJournalListPage";

const PageTitle = "Sales Journal";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SalesSalesJournalPage() {
  return <SalesJournalListPage />;
}


