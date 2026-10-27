import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { GoodsReceiptActionPage } from "@gr8books/frontend/products/books/ui/inventory/goods-receipt/action/GoodsReceiptActionPage";

const PageTitle = "Edit Goods Receipt";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function InventoryGoodsReceiptEditPage() {
  return <GoodsReceiptActionPage />;
}


