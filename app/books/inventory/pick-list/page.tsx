import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { PickListOverviewPage } from "@gr8books/books/ui/inventory/pick-list/overview/PickListOverviewPage";

const PageTitle = "Pick List";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function InventoryPickListPage() {
  return <PickListOverviewPage />;
}


