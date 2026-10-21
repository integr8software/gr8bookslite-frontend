import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { ItemBundlesFormPage } from "@gr8books/books/ui/item-management/item-bundles/ItemBundlesFormPage";

const PageTitle = "Edit Item Bundles";

export const metadata: Metadata = {
    title: `${PageTitle} | ${AppName}`,
    description: `${PageTitle} page for ${AppName}.`,
};

export default function ItemBundlesEditPage() {
    return <ItemBundlesFormPage />;
}
