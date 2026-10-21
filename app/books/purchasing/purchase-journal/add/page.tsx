import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { PurchaseJournalAction } from "@gr8books/books/ui/purchasing/purchase-journal/Action";

const PageTitle = "Add Purchase Journal";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function PurchasingPurchaseJournalAddPage() {
  return <PurchaseJournalAction />;
}


