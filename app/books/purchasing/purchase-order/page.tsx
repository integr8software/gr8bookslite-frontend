import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { PurchaseOrderOverviewPage } from "@gr8books/frontend/products/books/ui/purchasing/purchase-order/overview/PurchaseOrderOverviewPage";

const PageTitle = "Purchase Order";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function PurchasingPurchaseOrderPage() {
  return <PurchaseOrderOverviewPage />;
}


