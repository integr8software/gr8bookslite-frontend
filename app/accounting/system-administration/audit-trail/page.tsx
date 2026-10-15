import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { AuditTrailListPage } from "@/app/src/products/accounting/ui/system-administration/audit-trail/AuditTrailListPage";

const PageTitle = "Audit Trail";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SystemAdministrationAuditTrailPage() {
	return <AuditTrailListPage />;
}


