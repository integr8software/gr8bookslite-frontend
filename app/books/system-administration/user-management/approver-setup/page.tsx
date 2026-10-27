import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { ApproverSetupPage } from "@gr8books/frontend/products/books/ui//approval-management/approver-setup/ApproverSetupPage";

const PageTitle = "Approver Setup";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SystemAdministrationApproverSetupPage() {
  return <ApproverSetupPage />;
}
