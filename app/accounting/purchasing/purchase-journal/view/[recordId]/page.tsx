import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { PurchaseJournalAction } from "@/app/src/products/accounting/ui/purchasing/purchase-journal/Action";

const PageTitle = "View Purchase Journal";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function PurchasingPurchaseJournalViewPage() {
  return <PurchaseJournalAction />;
}


