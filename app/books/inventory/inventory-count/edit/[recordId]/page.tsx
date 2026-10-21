import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { InventoryCountFormPage } from "@gr8books/books/ui/inventory/inventory-count/InventoryCountFormPage";

const PageTitle = "Edit Inventory Count";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function InventoryInventoryCountEditPage() {
  return <InventoryCountFormPage />;
}


