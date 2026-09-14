import type { Metadata } from "next";
import { AppName } from "@/app/src/constants/shared/app/AppConstants";
import { CollectionTypeListPage } from "@/app/src/ui/modules/financial-maintenance/collection-type/CollectionTypeListPage";

const PageTitle = "Collection Type";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CollectionTypePage() {
  return <CollectionTypeListPage />;
}
