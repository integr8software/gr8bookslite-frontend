import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { ItemCategoryListPage } from "@/app/src/products/accounting/ui/item-management/item-category/ItemCategoryListPage";

const PageTitle = "Item Category";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function ItemCategoryPage() {
  return <ItemCategoryListPage />;
}


