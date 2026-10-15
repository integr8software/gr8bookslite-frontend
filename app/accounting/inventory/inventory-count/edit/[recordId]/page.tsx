import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { InventoryCountFormPage } from "@/app/src/products/accounting/ui/inventory/inventory-count/InventoryCountFormPage";

const PageTitle = "Edit Inventory Count";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function InventoryInventoryCountEditPage() {
  return <InventoryCountFormPage />;
}


