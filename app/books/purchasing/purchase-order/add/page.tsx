import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { PurchaseOrderActionPage } from "@gr8books/frontend/products/books/ui/purchasing/purchase-order/form/PurchaseOrderPage";

const PageTitle = "Add Purchase Order";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function PurchasingPurchaseOrderAddPage() {
  return <PurchaseOrderActionPage />;
}
