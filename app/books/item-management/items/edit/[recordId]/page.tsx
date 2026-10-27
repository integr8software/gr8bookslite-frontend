import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { ItemsFormPage } from "@gr8books/frontend/products/books/ui/item-management/items/form/ItemsFormPage";

const PageTitle = "Edit Item";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function ItemsEditPage() {
  return <ItemsFormPage />;
}
