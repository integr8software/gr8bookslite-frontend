import {
	approverSetupsControllerCreateV1,
	approverSetupsControllerFindAllV1,
	approverSetupsControllerFindCompanyUsersV1,
	approverSetupsControllerFindModulesV1,
	approverSetupsControllerRemoveV1,
	approverSetupsControllerUpdateStatusV1,
	approverSetupsControllerUpdateV1,
} from "@gr8books/frontend/shared/generated/api/approver-setups/approver-setups";
import type {
	ApproverSetupResponseDto,
	CreateApproverSetupDto,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type {
	ApproverAssignmentType,
	ApproverCondition,
	ApproverCoverageStatus,
	ApproverSetupModuleOption,
	ApproverSetupRecord,
	ApproverSetupUser,
} from "@gr8books/frontend/products/books/types/system-administration/user-management/approver-setup/ApproverSetupTypes";

export async function FetchApproverSetupModules() {
	const response = await approverSetupsControllerFindModulesV1();

	return response.modules.map<ApproverSetupModuleOption>((module) => ({
		code: module.code,
		id: String(module.id),
		name: module.name,
	}));
}

export async function FetchApproverSetupUsers(search = "", moduleCode?: string) {
	const users: ApproverSetupUser[] = [];
	for (let page = 1; ; page += 1) {
		const response = await approverSetupsControllerFindCompanyUsersV1({
			page,
			limit: 100,
			search: search.trim() || undefined,
			moduleCode,
		});
		users.push(...response.map<ApproverSetupUser>((user) => ({
		id: String(user.id),
		name: user.name,
		email: user.email,
		})));
		if (response.length < 100) break;
	}
	return users;
}

export async function FetchApproverSetups() {
	const records: ApproverSetupRecord[] = [];
	for (let page = 1; ; page += 1) {
		const response = await approverSetupsControllerFindAllV1({ page, limit: 100 });
		records.push(...response.items.map(MapApproverSetupApiRecord));
		if (page >= response.totalPages) break;
	}
	return records;
}

export async function CreateApproverSetup(payload: CreateApproverSetupDto) {
	const response = await approverSetupsControllerCreateV1(payload);
	return MapApproverSetupApiRecord(response.setup);
}

export async function UpdateApproverSetup({
	id,
	payload,
}: {
	id: string;
	payload: CreateApproverSetupDto;
}) {
	const response = await approverSetupsControllerUpdateV1(id, payload);

	return MapApproverSetupApiRecord(response.setup);
}

export async function UpdateApproverSetupStatus({
	id,
	status,
}: {
	id: string;
	status: string;
}) {
	const response = await approverSetupsControllerUpdateStatusV1(id, { status });

	return MapApproverSetupApiRecord(response.setup);
}

export async function DeleteApproverSetup(id: string) {
	await approverSetupsControllerRemoveV1(id);

	return id;
}

export function MapApproverSetupApiRecord(
	record: ApproverSetupResponseDto,
): ApproverSetupRecord {
	const approverUsers = record.approvers.map<ApproverSetupUser>((user) => ({
		id: String(user.id),
		name: user.name,
		email: user.email,
	}));

	return {
		id: record.id,
		approverUsers,
		approverIdsWithoutAccess: (record.approversWithoutAccess ?? []).map(String),
		assignmentType: (record.type || "Level-based") as ApproverAssignmentType,
		condition: (record.approverCondition ||
			"Any one approver") as ApproverCondition,
		effectiveTo: formatApiDate(record.validUntil),
		lastUpdatedAt: record.updatedAt.slice(0, 10),
		lastUpdatedBy: "System",
		levelName: record.levelName,
		moduleScope: record.moduleScope,
		sequence: record.level ?? 1,
		status: (record.status || "Active") as ApproverCoverageStatus,
		userIds: approverUsers.map((user) => user.id),
	};
}

function formatApiDate(value?: string | null) {
	return value ? value.slice(0, 10) : undefined;
}
