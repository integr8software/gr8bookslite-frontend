import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { AuditManagementReportsReportPage } from "@/app/src/products/accounting/ui/reports/audit-management-reports/AuditManagementReportsReportPage";

const PageTitle = "Audit & Management Reports";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function AuditManagementReportsModulePage() {
  return <AuditManagementReportsReportPage />;
}
