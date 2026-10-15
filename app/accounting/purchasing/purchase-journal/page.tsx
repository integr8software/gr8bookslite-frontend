import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { PurchaseJournalMain } from "@/app/src/products/accounting/ui/purchasing/purchase-journal/Main";

const PageTitle = "Purchase Journal";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function PurchasingPurchaseJournalPage() {
  return <PurchaseJournalMain />;
}


