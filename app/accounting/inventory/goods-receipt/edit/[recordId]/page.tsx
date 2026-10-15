import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { GoodsReceiptActionPage } from "@/app/src/products/accounting/ui/inventory/goods-receipt/action/GoodsReceiptActionPage";

const PageTitle = "Edit Goods Receipt";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function InventoryGoodsReceiptEditPage() {
  return <GoodsReceiptActionPage />;
}


