import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { CollectionTypeListPage } from "@gr8books/frontend/products/books/ui/financial-maintenance/collection-type/CollectionTypeListPage";

const PageTitle = "Collection Type";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CollectionTypePage() {
  return <CollectionTypeListPage />;
}
