import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { ItemPromotionsFormPage } from "@gr8books/books/ui/item-management/item-promotions/ItemPromotionsFormPage";

const PageTitle = "Edit Item Promotion";

export const metadata: Metadata = {
    title: `${PageTitle} | ${AppName}`,
    description: `${PageTitle} page for ${AppName}.`,
};

export default function ItemPromotionEditPage() {
    return <ItemPromotionsFormPage />;
}
