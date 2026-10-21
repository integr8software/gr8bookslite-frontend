import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { ItemsListPage } from "@gr8books/books/ui/item-management/items/overview/ItemsListPage";

const PageTitle = "Items";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function ItemsPage() {
  return <ItemsListPage />;
}
