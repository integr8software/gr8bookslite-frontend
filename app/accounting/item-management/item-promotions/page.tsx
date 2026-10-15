import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { ItemPromotionsListPage } from "@/app/src/products/accounting/ui/item-management/item-promotions/ItemPromotionsListPage";

const PageTitle = "Item Promotions";

export const metadata: Metadata = {
    title: `${PageTitle} | ${AppName}`,
    description: `${PageTitle} page for ${AppName}.`,
};

export default function ItemPromotionsPage() {
    return <ItemPromotionsListPage />;
}
