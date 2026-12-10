import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { CollectionTypeListPage } from "@gr8books/frontend/products/books/ui/financial-setup/collection-types/CollectionTypeListPage";

const PageTitle = "Collection Types";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CollectionTypePage() {
  return <CollectionTypeListPage />;
}
