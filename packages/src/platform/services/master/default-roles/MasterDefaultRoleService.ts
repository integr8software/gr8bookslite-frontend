import { MasterDefaultRolesStorageKey } from "@gr8books/frontend/platform/constants/master/default-roles/MasterDefaultRoleConstants";
import {
  InitialMasterDefaultRoles,
  MockMasterCompanies,
  MockMasterSystems,
} from "@gr8books/frontend/platform/data/master/default-roles/MasterDefaultRoleMockData";
import type {
  MasterCompanyOption,
  MasterDefaultRoleFormValues,
  MasterDefaultRoleRecord,
  MasterSystemOption,
} from "@gr8books/frontend/platform/types/master/default-roles/MasterDefaultRoleTypes";

const APPLICABILITY_SELECTED = "SELECTED" as const;

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

let inMemoryRoles: MasterDefaultRoleRecord[] = [...InitialMasterDefaultRoles];

export function getMasterDefaultRoles(): MasterDefaultRoleRecord[] {
  if (!isBrowser()) {
    return inMemoryRoles;
  }

  try {
    const raw = window.localStorage.getItem(MasterDefaultRolesStorageKey);
    if (!raw) {
      window.localStorage.setItem(MasterDefaultRolesStorageKey, JSON.stringify(InitialMasterDefaultRoles));
      inMemoryRoles = [...InitialMasterDefaultRoles];
      return inMemoryRoles;
    }

    const parsed = JSON.parse(raw) as MasterDefaultRoleRecord[];
    if (Array.isArray(parsed)) {
      // Migrate legacy records that had systemCode / systemName
      const migrated = parsed.map((record) => {
        const legacyRecord = record as unknown as {
          systemCode?: string;
          systemName?: string;
        };
        if (!record.systemCodes && legacyRecord.systemCode) {
          return {
            ...record,
            systemCodes: [legacyRecord.systemCode],
            systemNames: [legacyRecord.systemName ?? legacyRecord.systemCode],
          };
        }
        return record;
      });
      inMemoryRoles = migrated;
      return migrated;
    }
  } catch {
    // Fallback to in-memory state on error
  }

  return inMemoryRoles;
}

function persistRoles(roles: MasterDefaultRoleRecord[]): void {
  inMemoryRoles = roles;
  if (isBrowser()) {
    try {
      window.localStorage.setItem(MasterDefaultRolesStorageKey, JSON.stringify(roles));
    } catch {
      // Storage quota or restriction fallback
    }
  }
}

export function getMasterDefaultRoleById(recordId: string): MasterDefaultRoleRecord | null {
  const roles = getMasterDefaultRoles();
  return roles.find((r) => r.id === recordId) ?? null;
}

export function createMasterDefaultRole(input: MasterDefaultRoleFormValues): MasterDefaultRoleRecord {
  const roles = getMasterDefaultRoles();
  const systemMap = new Map(MockMasterSystems.map((s) => [s.code, s.name]));
  const systemNames = input.systemCodes.map((code) => systemMap.get(code) ?? code);

  const companyMap = new Map<string, string>(MockMasterCompanies.map((c) => [c.id, c.name]));

  const selectedCompanyNames =
    input.applicability === APPLICABILITY_SELECTED ? input.selectedCompanyIds.map((id) => companyMap.get(id) ?? id) : [];

  const now = new Date().toISOString();
  const newRecord: MasterDefaultRoleRecord = {
    id: `def-role-${Date.now()}`,
    name: input.name.trim(),
    description: input.description.trim(),
    systemCodes: input.systemCodes,
    systemNames,
    moduleCount: input.modules.length,
    modules: input.modules,
    applicability: input.applicability,
    selectedCompanyIds: input.applicability === APPLICABILITY_SELECTED ? input.selectedCompanyIds : [],
    selectedCompanyNames,
    status: input.status,
    createdAt: now,
    updatedAt: now,
  };

  const updated = [newRecord, ...roles];
  persistRoles(updated);
  return newRecord;
}

export function updateMasterDefaultRole(recordId: string, input: MasterDefaultRoleFormValues): MasterDefaultRoleRecord {
  const roles = getMasterDefaultRoles();
  const existing = roles.find((r) => r.id === recordId);
  if (!existing) {
    throw new Error(`Default role with id ${recordId} not found`);
  }

  const systemMap = new Map(MockMasterSystems.map((s) => [s.code, s.name]));
  const systemNames = input.systemCodes.map((code) => systemMap.get(code) ?? code);

  const companyMap = new Map<string, string>(MockMasterCompanies.map((c) => [c.id, c.name]));

  const selectedCompanyNames =
    input.applicability === APPLICABILITY_SELECTED ? input.selectedCompanyIds.map((id) => companyMap.get(id) ?? id) : [];

  const updatedRecord: MasterDefaultRoleRecord = {
    ...existing,
    name: input.name.trim(),
    description: input.description.trim(),
    systemCodes: input.systemCodes,
    systemNames,
    moduleCount: input.modules.length,
    modules: input.modules,
    applicability: input.applicability,
    selectedCompanyIds: input.applicability === APPLICABILITY_SELECTED ? input.selectedCompanyIds : [],
    selectedCompanyNames,
    status: input.status,
    updatedAt: new Date().toISOString(),
  };

  const updatedList = roles.map((r) => (r.id === recordId ? updatedRecord : r));
  persistRoles(updatedList);
  return updatedRecord;
}

export function toggleMasterDefaultRoleStatus(recordId: string): MasterDefaultRoleRecord {
  const roles = getMasterDefaultRoles();
  const existing = roles.find((r) => r.id === recordId);
  if (!existing) {
    throw new Error(`Default role with id ${recordId} not found`);
  }

  const nextStatus = existing.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
  const updatedRecord: MasterDefaultRoleRecord = {
    ...existing,
    status: nextStatus,
    updatedAt: new Date().toISOString(),
  };

  const updatedList = roles.map((r) => (r.id === recordId ? updatedRecord : r));
  persistRoles(updatedList);
  return updatedRecord;
}

export function resetMasterDefaultRoles(): MasterDefaultRoleRecord[] {
  persistRoles([...InitialMasterDefaultRoles]);
  return [...InitialMasterDefaultRoles];
}

export function getMasterSystems(): readonly MasterSystemOption[] {
  return MockMasterSystems;
}

export function getMasterCompanies(): readonly MasterCompanyOption[] {
  return MockMasterCompanies;
}

export function propagateMasterDefaultRole(recordId: string): { success: boolean; message: string; propagatedCompanyCount: number } {
  const roles = getMasterDefaultRoles();
  const existing = roles.find((r) => r.id === recordId);
  if (!existing) {
    throw new Error(`Default role with id ${recordId} not found`);
  }
  const count = existing.applicability === APPLICABILITY_SELECTED ? existing.selectedCompanyIds.length : MockMasterCompanies.length;
  return {
    success: true,
    message: `Default role "${existing.name}" propagated to ${count} companies successfully.`,
    propagatedCompanyCount: count,
  };
}
