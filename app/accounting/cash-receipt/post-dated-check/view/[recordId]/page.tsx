import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { PostDatedCheckActionPage } from "@/app/src/products/accounting/ui/cash-receipt/post-dated-check/action/PostDatedCheckActionPage";

const PageTitle = "View Post Dated Check";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashReceiptPostDatedCheckViewPage() {
  return <PostDatedCheckActionPage />;
}
