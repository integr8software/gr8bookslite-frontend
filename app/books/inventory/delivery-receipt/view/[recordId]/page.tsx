import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { DeliveryReceiptActionPage } from "@gr8books/frontend/products/books/ui/inventory/delivery-receipt/action/DeliveryReceiptPage";

const PageTitle = "View Delivery Receipt";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function InventoryDeliveryReceiptViewPage() {
  return <DeliveryReceiptActionPage />;
}
