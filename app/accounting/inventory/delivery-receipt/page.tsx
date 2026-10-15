import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { DeliveryReceiptOverviewPage } from "@/app/src/products/accounting/ui/inventory/delivery-receipt/overview/DeliveryReceiptOverviewPage";

const PageTitle = "Delivery Receipt";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function InventoryDeliveryReceiptPage() {
  return <DeliveryReceiptOverviewPage />;
}


