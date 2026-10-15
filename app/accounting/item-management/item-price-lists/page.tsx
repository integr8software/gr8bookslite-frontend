import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { PriceListsListPage } from "@/app/src/products/accounting/ui/item-management/item-price-lists/PriceListsListPage";

const PageTitle = "Item Price List";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function PriceListsPage() {
  return <PriceListsListPage />;
}
