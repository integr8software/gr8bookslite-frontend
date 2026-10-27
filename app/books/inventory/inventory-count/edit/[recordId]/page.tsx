import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { InventoryCountFormPage } from "@gr8books/frontend/products/books/ui/inventory/inventory-count/InventoryCountFormPage";

const PageTitle = "Edit Inventory Count";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function InventoryInventoryCountEditPage() {
  return <InventoryCountFormPage />;
}


