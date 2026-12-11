import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { ItemCategoryListPage } from "@gr8books/frontend/products/books/ui/item-management/item-category/ItemCategoryListPage";

const PageTitle = "Item Categories";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function ItemCategoryPage() {
  return <ItemCategoryListPage />;
}


