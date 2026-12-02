import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { PurchaseJournalFormPage } from "@gr8books/frontend/products/books/ui/purchasing/purchase-journal/form/PurchaseJournalFormPage";

const PageTitle = "Edit Purchase Journal";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function PurchasingPurchaseJournalEditPage() {
  return <PurchaseJournalFormPage />;
}


