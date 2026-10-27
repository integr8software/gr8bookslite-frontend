import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { SystemAdministrationApprovalManagementMain } from "@gr8books/frontend/products/books/ui/approval-management/SystemAdministrationApprovalManagementMain";

const PageTitle = "Approval Management";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SystemAdministrationApprovalManagementPage() {
  return <SystemAdministrationApprovalManagementMain />;
}
