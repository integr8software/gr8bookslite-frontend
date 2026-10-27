import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { MasterAuditLogListPage } from "@gr8books/frontend/platform/ui/master/audit-logs/MasterAuditLogListPage";

export const metadata: Metadata = {
	title: `Audit Logs | ${AppName}`,
	description: `Master audit logs for ${AppName}.`,
};

export default function MasterAuditLogsPage() {
	return <MasterAuditLogListPage />;
}
