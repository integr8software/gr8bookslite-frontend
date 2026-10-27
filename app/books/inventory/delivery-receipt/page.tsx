import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { DeliveryReceiptOverviewPage } from "@gr8books/frontend/products/books/ui/inventory/delivery-receipt/overview/DeliveryReceiptOverviewPage";

const PageTitle = "Delivery Receipt";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function InventoryDeliveryReceiptPage() {
  return <DeliveryReceiptOverviewPage />;
}


