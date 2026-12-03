import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { WorkspaceReturnAndRefundPage } from "@gr8books/frontend/platform/ui/workspace/return-and-refund/WorkspaceReturnAndRefundPage";

export const metadata: Metadata = {
  title: `Return & Refund | ${AppName}`,
  description: `Request returns and track refunds for ${AppName} workspace purchases.`,
};

export default function ReturnAndRefundPage() {
  return <WorkspaceReturnAndRefundPage />;
}
