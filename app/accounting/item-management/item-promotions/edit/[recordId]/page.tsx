import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { ItemPromotionsFormPage } from "@/app/src/products/accounting/ui/item-management/item-promotions/ItemPromotionsFormPage";

const PageTitle = "Edit Item Promotion";

export const metadata: Metadata = {
    title: `${PageTitle} | ${AppName}`,
    description: `${PageTitle} page for ${AppName}.`,
};

export default function ItemPromotionEditPage() {
    return <ItemPromotionsFormPage />;
}
