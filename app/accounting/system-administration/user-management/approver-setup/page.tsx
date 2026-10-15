import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { ApproverSetupPage } from "@/app/src/products/accounting/ui//approval-management/approver-setup/ApproverSetupPage";

const PageTitle = "Approver Setup";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SystemAdministrationApproverSetupPage() {
  return <ApproverSetupPage />;
}
