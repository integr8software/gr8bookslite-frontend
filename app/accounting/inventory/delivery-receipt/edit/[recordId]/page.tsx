import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { DeliveryReceiptActionPage } from "@/app/src/products/accounting/ui/inventory/delivery-receipt/action/DeliveryReceiptPage";

const PageTitle = "Edit Delivery Receipt";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function InventoryDeliveryReceiptEditPage() {
  return <DeliveryReceiptActionPage />;
}
