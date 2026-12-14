import type {
  DeleteMasterDefaultRoleResponseDto,
  MasterDefaultRoleContextResponseDto,
  MasterDefaultRoleDetailResponseDto,
  MasterDefaultRoleItemDto,
  MasterDefaultRoleListResponseDto,
  PropagateMasterDefaultRoleResponseDto,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import type {
  MasterCompanyOption,
  MasterDefaultRoleFormValues,
  MasterDefaultRolePermissionAction,
  MasterDefaultRoleRecord,
  MasterSystemOption,
} from "@gr8books/frontend/platform/types/master/default-roles/MasterDefaultRoleTypes";

export function mapBackendRecordToFrontend(backend: MasterDefaultRoleItemDto): MasterDefaultRoleRecord {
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
  const response = await ApiClient.get<MasterDefaultRoleListResponseDto>("/master/default-roles");
  return response.data.roles.map(mapBackendRecordToFrontend);
}

export async function fetchMasterDefaultRoleById(id: string | number): Promise<MasterDefaultRoleRecord> {
  const response = await ApiClient.get<MasterDefaultRoleDetailResponseDto>(`/master/default-roles/${id}`);
  return mapBackendRecordToFrontend(response.data.role);
}

export async function fetchMasterDefaultRoleContext(): Promise<{
  systems: MasterSystemOption[];
  companies: MasterCompanyOption[];
}> {
  const response = await ApiClient.get<MasterDefaultRoleContextResponseDto>("/master/default-roles/context");

  const systems: MasterSystemOption[] = (response.data.systems || []).map((sys) => ({
    code: sys.code,
    name: sys.name,
    description: sys.description || "",
    modules: (sys.modules || []).map((m) => ({
      id: Number(m.id),
      code: m.code,
      name: m.name,
      description: m.description || "",
      icon: m.icon || "",
      systemCode: m.systemCode,
      supportedActions: (m.supportedActions || []) as MasterDefaultRolePermissionAction[],
    })),
  }));
  const companies: MasterCompanyOption[] = (response.data.companies || []).map((c) => ({
    id: String(c.id),
    name: c.name,
    code: c.code,
  }));

  return { systems, companies };
}

export async function createMasterDefaultRoleApi(input: MasterDefaultRoleFormValues): Promise<MasterDefaultRoleRecord> {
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

  const response = await ApiClient.post<MasterDefaultRoleDetailResponseDto>("/master/default-roles", payload);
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

  const response = await ApiClient.patch<MasterDefaultRoleDetailResponseDto>(`/master/default-roles/${id}`, payload);
  return mapBackendRecordToFrontend(response.data.role);
}

export async function toggleMasterDefaultRoleStatusApi(id: string | number, isActive: boolean): Promise<MasterDefaultRoleRecord> {
  const response = await ApiClient.patch<MasterDefaultRoleDetailResponseDto>(`/master/default-roles/${id}/status`, { isActive });
  return mapBackendRecordToFrontend(response.data.role);
}

export async function deleteMasterDefaultRoleApi(id: string | number): Promise<DeleteMasterDefaultRoleResponseDto> {
  const response = await ApiClient.delete<DeleteMasterDefaultRoleResponseDto>(`/master/default-roles/${id}`);
  return response.data;
}

export async function propagateMasterDefaultRoleApi(id: string | number): Promise<PropagateMasterDefaultRoleResponseDto> {
  const response = await ApiClient.post<PropagateMasterDefaultRoleResponseDto>(`/master/default-roles/${id}/propagate`);
  return response.data;
}
