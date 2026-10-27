import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { ItemBundlesFormPage } from "@gr8books/frontend/products/books/ui/item-management/item-bundles/ItemBundlesFormPage";

const PageTitle = "View Item Bundles";

export const metadata: Metadata = {
    title: `${PageTitle} | ${AppName}`,
    description: `${PageTitle} page for ${AppName}.`,
};

export default function ItemBundlesViewPage() {
    return <ItemBundlesFormPage />;
}
