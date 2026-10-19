import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { ItemVariationsListPage } from "@/app/src/products/books/ui/item-management/item-variations/ItemVariationsListPage";

const PageTitle = "Item Variations";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function ItemVariationsPage() {
  return <ItemVariationsListPage />;
}
