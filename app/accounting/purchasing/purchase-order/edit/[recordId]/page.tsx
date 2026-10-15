import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { PurchaseOrderActionPage } from "@/app/src/products/accounting/ui/purchasing/purchase-order/form/PurchaseOrderPage";

const PageTitle = "Edit Purchase Order";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function PurchasingPurchaseOrderEditPage() {
  return <PurchaseOrderActionPage />;
}
