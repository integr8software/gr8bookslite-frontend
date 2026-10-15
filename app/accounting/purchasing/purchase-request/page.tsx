import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { PurchaseRequestOverviewPage } from "@/app/src/products/accounting/ui/purchasing/purchase-request/overview/PurchaseRequestOverviewPage";

const PageTitle = "Purchase Request";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function PurchasingPurchaseRequestPage() {
  return <PurchaseRequestOverviewPage />;
}


