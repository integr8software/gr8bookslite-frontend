import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { ItemsListPage } from "@/app/src/products/accounting/ui/item-management/items/overview/ItemsListPage";

const PageTitle = "Items";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function ItemsPage() {
  return <ItemsListPage />;
}
