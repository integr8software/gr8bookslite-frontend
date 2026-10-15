import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { InventoryCountListPage } from "@/app/src/products/accounting/ui/inventory/inventory-count/InventoryCountListPage";

const PageTitle = "Inventory Count";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function InventoryInventoryCountPage() {
  return <InventoryCountListPage />;
}


