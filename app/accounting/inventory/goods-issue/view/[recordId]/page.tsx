import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { GoodsIssueActionPage } from "@/app/src/products/accounting/ui/inventory/goods-issue/action/GoodsIssueActionPage";

const PageTitle = "View Goods Issue";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function InventoryGoodsIssueViewPage() {
  return <GoodsIssueActionPage />;
}


