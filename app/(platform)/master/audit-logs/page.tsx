import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { MasterAuditLogListPage } from "@/app/src/platform/master/ui/audit-logs/MasterAuditLogListPage";

export const metadata: Metadata = {
	title: `Audit Logs | ${AppName}`,
	description: `Master audit logs for ${AppName}.`,
};

export default function MasterAuditLogsPage() {
	return <MasterAuditLogListPage />;
}
