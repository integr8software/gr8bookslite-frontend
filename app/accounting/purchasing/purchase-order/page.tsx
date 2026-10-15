import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { PurchaseOrderOverviewPage } from "@/app/src/products/accounting/ui/purchasing/purchase-order/overview/PurchaseOrderOverviewPage";

const PageTitle = "Purchase Order";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function PurchasingPurchaseOrderPage() {
  return <PurchaseOrderOverviewPage />;
}


