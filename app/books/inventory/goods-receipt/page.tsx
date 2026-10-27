import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { GoodsReceiptOverviewPage } from "@gr8books/frontend/products/books/ui/inventory/goods-receipt/overview/GoodsReceiptOverviewPage";

const PageTitle = "Goods Receipt";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function InventoryGoodsReceiptPage() {
  return <GoodsReceiptOverviewPage />;
}


