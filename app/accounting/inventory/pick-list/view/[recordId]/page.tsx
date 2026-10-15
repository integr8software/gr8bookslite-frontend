import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { PickListActionPage } from "@/app/src/products/accounting/ui/inventory/pick-list/action/PickListActionPage";

const PageTitle = "View Pick List";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function InventoryPickListViewPage() {
  return <PickListActionPage />;
}


