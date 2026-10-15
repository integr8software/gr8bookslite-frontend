import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { ItemsFormPage } from "@/app/src/products/accounting/ui/item-management/items/form/ItemsFormPage";

const PageTitle = "Edit Item";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function ItemsEditPage() {
  return <ItemsFormPage />;
}
