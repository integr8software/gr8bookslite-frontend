import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { AuditTrailListPage } from "@gr8books/frontend/products/books/ui/system-administration/audit-trail/AuditTrailListPage";

const PageTitle = "Audit Trail";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SystemAdministrationAuditTrailPage() {
	return <AuditTrailListPage />;
}


