import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { PurchaseJournalListPage } from "@gr8books/frontend/products/books/ui/purchasing/purchase-journal/overview/PurchaseJournalListPage";

const PageTitle = "Purchase Journal";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function PurchasingPurchaseJournalPage() {
  return <PurchaseJournalListPage />;
}


