import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { PostDatedCheckOverviewPage } from "@gr8books/books/ui/cash-receipt/post-dated-check/overview/PostDatedCheckOverviewPage";

const PageTitle = "Post Dated Check";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashReceiptPostDatedCheckPage() {
  return <PostDatedCheckOverviewPage />;
}
