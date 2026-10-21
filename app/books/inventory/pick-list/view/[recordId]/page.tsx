import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { PickListActionPage } from "@gr8books/books/ui/inventory/pick-list/action/PickListActionPage";

const PageTitle = "View Pick List";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function InventoryPickListViewPage() {
  return <PickListActionPage />;
}


