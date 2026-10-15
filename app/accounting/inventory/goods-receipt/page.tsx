import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { GoodsReceiptOverviewPage } from "@/app/src/products/accounting/ui/inventory/goods-receipt/overview/GoodsReceiptOverviewPage";

const PageTitle = "Goods Receipt";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function InventoryGoodsReceiptPage() {
  return <GoodsReceiptOverviewPage />;
}


