import { MainModuleCatalogSearchItems } from "@gr8books/frontend/products/books/data/navigation/ModuleCatalogData";
import type { WorkspaceAuditLogRecord } from "@gr8books/frontend/platform/types/workspace/audit-logs/WorkspaceAuditLogTypes";
import type {
	AuditTrailModuleOption,
	AuditTrailRecord,
} from "@gr8books/frontend/products/books/types/system-administration/audit-trail/AuditTrailTypes";

export const AuditTrailModuleOptions: AuditTrailModuleOption[] =
	MainModuleCatalogSearchItems.map((item) => ({
		key: item.key,
		label: item.label,
	}));

export function mapWorkspaceAuditRecord(record: WorkspaceAuditLogRecord): AuditTrailRecord {
	const moduleOption = AuditTrailModuleOptions.find(
		(option) => option.label.toLowerCase() === record.module.toLowerCase(),
	);

	return {
		id: record.id,
		action: record.action,
		actorName: record.actorName,
		actorRole: record.actorRole,
		branchId: record.branchId,
		branchName: record.branchName,
		createdAt: record.createdAt,
		description: record.description,
		entityId: record.recordId,
		entityType: record.module,
		ipAddress: record.ipAddress,
		moduleKey: moduleOption?.key ?? record.module,
		module: record.module,
	};
}
