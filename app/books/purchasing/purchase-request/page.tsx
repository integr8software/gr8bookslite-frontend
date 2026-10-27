import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { PurchaseRequestOverviewPage } from "@gr8books/frontend/products/books/ui/purchasing/purchase-request/overview/PurchaseRequestOverviewPage";

const PageTitle = "Purchase Request";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function PurchasingPurchaseRequestPage() {
  return <PurchaseRequestOverviewPage />;
}


