import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { FetchBackend } from "@gr8books/frontend/platform/services/auth/AuthBackendServer";
import {
	MapWorkspaceAuditLogApiRecord,
	type WorkspaceAuditLogApiRecord,
} from "@gr8books/frontend/platform/services/workspace/audit-logs/WorkspaceAuditLogApi";
import { WorkspaceAuditLogListPage } from "@gr8books/frontend/platform/ui/workspace/audit-logs/WorkspaceAuditLogListPage";

export const metadata: Metadata = {
	title: `Audit Logs | ${AppName}`,
	description: `Audit logs workspace mockup for ${AppName}.`,
};

export default async function AuditLogsPage() {
	const initialRecords = await GetInitialWorkspaceAuditLogs();

	return <WorkspaceAuditLogListPage initialRecords={initialRecords} />;
}

async function GetInitialWorkspaceAuditLogs() {
	try {
		const response = await FetchBackend("/workspace/audit-logs", {
			method: "GET",
		});

		if (!response.ok) {
			return [];
		}

		const records = (await response.json()) as WorkspaceAuditLogApiRecord[];

		return Array.isArray(records)
			? records.map(MapWorkspaceAuditLogApiRecord)
			: [];
	} catch {
		return [];
	}
}
