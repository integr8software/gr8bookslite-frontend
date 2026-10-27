import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { InventoryCountListPage } from "@gr8books/frontend/products/books/ui/inventory/inventory-count/InventoryCountListPage";

const PageTitle = "Inventory Count";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function InventoryInventoryCountPage() {
  return <InventoryCountListPage />;
}


