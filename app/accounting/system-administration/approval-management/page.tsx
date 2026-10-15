import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { SystemAdministrationApprovalManagementMain } from "@/app/src/products/accounting/ui/approval-management/SystemAdministrationApprovalManagementMain";

const PageTitle = "Approval Management";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SystemAdministrationApprovalManagementPage() {
  return <SystemAdministrationApprovalManagementMain />;
}
