import { ApiClient } from "@/app/src/services/shared/api/ApiClient";
import type {
	MasterCompanyOption,
	MasterDefaultRoleFormValues,
	MasterDefaultRolePermissionAction,
	MasterDefaultRoleRecord,
	MasterSystemOption,
} from "@/app/src/types/master/default-roles/MasterDefaultRoleTypes";

export type MasterDefaultRoleBackendRecord = {
	id: number;
	code: string;
	name: string;
	description: string | null;
	applicability: "ALL" | "NEW_ONLY" | "SELECTED";
	isActive: boolean;
	status: "ACTIVE" | "INACTIVE";
	systemCodes: string[];
	systemNames: string[];
	moduleCount: number;
	modules: Array<{
		moduleCode: string;
		canView: boolean;
		canCreate: boolean;
		canUpdate: boolean;
		canCancel: boolean;
		canUncancel: boolean;
		canExport: boolean;
		actions: string[];
	}>;
	selectedCompanyIds: number[];
	selectedCompanyNames: string[];
	createdAt: string;
	updatedAt: string;
};

export type MasterDefaultRolesListResponse = {
	roles: MasterDefaultRoleBackendRecord[];
};

export type MasterDefaultRoleSingleResponse = {
	role: MasterDefaultRoleBackendRecord;
};

export type MasterDefaultRoleContextResponse = {
	systems: MasterSystemOption[];
	companies: Array<{ id: number; name: string; code: string }>;
};

export function mapBackendRecordToFrontend(
	backend: MasterDefaultRoleBackendRecord,
): MasterDefaultRoleRecord {
	return {
		id: String(backend.id),
		name: backend.name,
		description: backend.description || "",
		systemCodes: backend.systemCodes || [],
		systemNames: backend.systemNames || [],
		moduleCount: backend.moduleCount || (backend.modules?.length ?? 0),
		modules: (backend.modules || []).map((m, idx) => ({
			moduleId: idx + 1,
			moduleCode: m.moduleCode,
			moduleName: m.moduleCode,
			systemCode: backend.systemCodes?.[0] || "",
			actions: (m.actions || []) as MasterDefaultRolePermissionAction[],
		})),
		applicability: backend.applicability,
		selectedCompanyIds: (backend.selectedCompanyIds || []).map(String),
		selectedCompanyNames: backend.selectedCompanyNames || [],
		status: backend.isActive ? "ACTIVE" : "INACTIVE",
		createdAt: backend.createdAt,
		updatedAt: backend.updatedAt,
	};
}

export async function fetchMasterDefaultRoles(): Promise<MasterDefaultRoleRecord[]> {
	const response = await ApiClient.get<MasterDefaultRolesListResponse>(
		"/master/default-roles",
	);
	return response.data.roles.map(mapBackendRecordToFrontend);
}

export async function fetchMasterDefaultRoleById(
	id: string | number,
): Promise<MasterDefaultRoleRecord> {
	const response = await ApiClient.get<MasterDefaultRoleSingleResponse>(
		`/master/default-roles/${id}`,
	);
	return mapBackendRecordToFrontend(response.data.role);
}

export async function fetchMasterDefaultRoleContext(): Promise<{
	systems: MasterSystemOption[];
	companies: MasterCompanyOption[];
}> {
	const response = await ApiClient.get<MasterDefaultRoleContextResponse>(
		"/master/default-roles/context",
	);

	const systems = response.data.systems || [];
	const companies: MasterCompanyOption[] = (response.data.companies || []).map(
		(c) => ({
			id: String(c.id),
			name: c.name,
			code: c.code,
		}),
	);

	return { systems, companies };
}

export async function createMasterDefaultRoleApi(
	input: MasterDefaultRoleFormValues,
): Promise<MasterDefaultRoleRecord> {
	const payload = {
		name: input.name,
		description: input.description,
		applicability: input.applicability,
		isActive: input.status === "ACTIVE",
		syncToCompanies: Boolean(input.syncToCompanies),
		systemCodes: input.systemCodes,
		permissions: input.modules.map((m) => ({
			moduleCode: m.moduleCode,
			canView: m.actions.includes("view"),
			canCreate: m.actions.includes("create"),
			canUpdate: m.actions.includes("update"),
			canCancel: m.actions.includes("cancel"),
			canUncancel: m.actions.includes("uncancel"),
			canExport: m.actions.includes("export"),
		})),
		companyIds: input.selectedCompanyIds.map(Number).filter((n) => !isNaN(n)),
	};

	const response = await ApiClient.post<MasterDefaultRoleSingleResponse>(
		"/master/default-roles",
		payload,
	);
	return mapBackendRecordToFrontend(response.data.role);
}

export async function updateMasterDefaultRoleApi(
	id: string | number,
	input: MasterDefaultRoleFormValues,
): Promise<MasterDefaultRoleRecord> {
	const payload = {
		name: input.name,
		description: input.description,
		applicability: input.applicability,
		isActive: input.status === "ACTIVE",
		syncToCompanies: Boolean(input.syncToCompanies),
		systemCodes: input.systemCodes,
		permissions: input.modules.map((m) => ({
			moduleCode: m.moduleCode,
			canView: m.actions.includes("view"),
			canCreate: m.actions.includes("create"),
			canUpdate: m.actions.includes("update"),
			canCancel: m.actions.includes("cancel"),
			canUncancel: m.actions.includes("uncancel"),
			canExport: m.actions.includes("export"),
		})),
		companyIds: input.selectedCompanyIds.map(Number).filter((n) => !isNaN(n)),
	};

	const response = await ApiClient.patch<MasterDefaultRoleSingleResponse>(
		`/master/default-roles/${id}`,
		payload,
	);
	return mapBackendRecordToFrontend(response.data.role);
}

export async function toggleMasterDefaultRoleStatusApi(
	id: string | number,
	isActive: boolean,
): Promise<MasterDefaultRoleRecord> {
	const response = await ApiClient.patch<MasterDefaultRoleSingleResponse>(
		`/master/default-roles/${id}/status`,
		{ isActive },
	);
	return mapBackendRecordToFrontend(response.data.role);
}

export async function propagateMasterDefaultRoleApi(
	id: string | number,
): Promise<{ success: boolean; message: string; propagatedCompanyCount: number }> {
	const response = await ApiClient.post<{
		success: boolean;
		message: string;
		propagatedCompanyCount: number;
	}>(`/master/default-roles/${id}/propagate`);
	return response.data;
}
