import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { AuditManagementReportsReportPage } from "@gr8books/books/ui/reports/audit-management-reports/AuditManagementReportsReportPage";

const PageTitle = "Audit & Management Reports";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function AuditManagementReportsModulePage() {
  return <AuditManagementReportsReportPage />;
}
