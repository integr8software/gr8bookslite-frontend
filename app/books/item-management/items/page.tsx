import type { Metadata } from "next";
import { Suspense } from "react";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { ItemsListPage } from "@gr8books/frontend/products/books/ui/item-management/items/overview/ItemsListPage";

const PageTitle = "Items";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function ItemsPage() {
  return (
    <Suspense fallback={null}>
      <ItemsListPage />
    </Suspense>
  );
}
