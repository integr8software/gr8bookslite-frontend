import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { ItemBundlesFormPage } from "@/app/src/products/accounting/ui/item-management/item-bundles/ItemBundlesFormPage";

const PageTitle = "Edit Item Bundles";

export const metadata: Metadata = {
    title: `${PageTitle} | ${AppName}`,
    description: `${PageTitle} page for ${AppName}.`,
};

export default function ItemBundlesEditPage() {
    return <ItemBundlesFormPage />;
}
