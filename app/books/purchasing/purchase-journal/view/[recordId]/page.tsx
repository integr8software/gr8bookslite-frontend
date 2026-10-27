import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { PurchaseJournalAction } from "@gr8books/frontend/products/books/ui/purchasing/purchase-journal/Action";

const PageTitle = "View Purchase Journal";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function PurchasingPurchaseJournalViewPage() {
  return <PurchaseJournalAction />;
}


