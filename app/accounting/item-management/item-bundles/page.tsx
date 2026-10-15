import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { ItemBundlesListPage } from "@/app/src/products/accounting/ui/item-management/item-bundles/ItemBundlesListPage";

const PageTitle = "Item Bundles";

export const metadata: Metadata = {
    title: `${PageTitle} | ${AppName}`,
    description: `${PageTitle} page for ${AppName}.`,
};

export default function ItemBundlesPage() {
    return <ItemBundlesListPage />;
}
