import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { PickListOverviewPage } from "@/app/src/products/accounting/ui/inventory/pick-list/overview/PickListOverviewPage";

const PageTitle = "Pick List";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function InventoryPickListPage() {
  return <PickListOverviewPage />;
}


