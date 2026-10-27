import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { GoodsIssueActionPage } from "@gr8books/frontend/products/books/ui/inventory/goods-issue/action/GoodsIssueActionPage";

const PageTitle = "Edit Goods Issue";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function InventoryGoodsIssueEditPage() {
  return <GoodsIssueActionPage />;
}


