import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { PriceListsListPage } from "@gr8books/frontend/products/books/ui/item-management/item-price-lists/PriceListsListPage";

const PageTitle = "Item Price Lists";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function PriceListsPage() {
  return <PriceListsListPage />;
}
