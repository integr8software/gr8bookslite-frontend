import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { GoodsIssueOverviewPage } from "@gr8books/frontend/products/books/ui/inventory/goods-issue/overview/GoodsIssueOverviewPage";

const PageTitle = "Goods Issue";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function InventoryGoodsIssuePage() {
  return <GoodsIssueOverviewPage />;
}


