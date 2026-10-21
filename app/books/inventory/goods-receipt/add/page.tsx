import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { GoodsReceiptActionPage } from "@gr8books/books/ui/inventory/goods-receipt/action/GoodsReceiptActionPage";

const PageTitle = "Add Goods Receipt";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function InventoryGoodsReceiptAddPage() {
  return <GoodsReceiptActionPage />;
}


