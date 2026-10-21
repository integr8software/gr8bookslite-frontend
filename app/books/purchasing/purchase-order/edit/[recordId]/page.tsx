import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { PurchaseOrderActionPage } from "@gr8books/books/ui/purchasing/purchase-order/form/PurchaseOrderPage";

const PageTitle = "Edit Purchase Order";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function PurchasingPurchaseOrderEditPage() {
  return <PurchaseOrderActionPage />;
}
