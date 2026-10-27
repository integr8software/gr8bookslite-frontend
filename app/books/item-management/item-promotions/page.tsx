import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { ItemPromotionsListPage } from "@gr8books/frontend/products/books/ui/item-management/item-promotions/ItemPromotionsListPage";

const PageTitle = "Item Promotions";

export const metadata: Metadata = {
    title: `${PageTitle} | ${AppName}`,
    description: `${PageTitle} page for ${AppName}.`,
};

export default function ItemPromotionsPage() {
    return <ItemPromotionsListPage />;
}
