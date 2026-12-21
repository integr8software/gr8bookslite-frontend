import {
  AuthEffectiveRoleCodes,
  AuthMembershipRoleCodes,
  type AuthEffectiveRole,
  type AuthMembershipRole,
  type AuthProfile,
} from "@gr8books/frontend/platform/types/auth/AuthTypes";

export function GetAuthProfileAccess(profile: AuthProfile | undefined) {
  return profile?.activeAccess ?? profile?.access ?? null;
}

export function GetAuthProfileCompanyId(profile: AuthProfile | undefined) {
  return profile?.activeCompanyId ?? profile?.companyId ?? GetAuthProfileAccess(profile)?.companyId ?? null;
}

export function GetAuthProfileMembershipRole(profile: AuthProfile | undefined): AuthMembershipRole {
  const access = GetAuthProfileAccess(profile);
  const accessMembershipRole = access?.membershipRole ?? access?.role;

  if (accessMembershipRole) {
    return accessMembershipRole;
  }

  if (profile?.role) {
    return profile.role;
  }

  const activeCompanyId = GetAuthProfileCompanyId(profile);
  const activeCompanyMembership = profile?.companies?.find((company) => company.companyId === activeCompanyId) ?? profile?.companies?.[0];

  return activeCompanyMembership?.role ?? null;
}

/** Admin and Super Admin hold every module action; other users need `${moduleCode}:${action}` in their active access permissions. */
export function HasAuthProfileModulePermission(profile: AuthProfile | undefined, moduleCode: string, action: string) {
  const effectiveRole = ResolveAuthProfileEffectiveRole(profile);
  if (effectiveRole === AuthEffectiveRoleCodes.Admin || effectiveRole === AuthEffectiveRoleCodes.SuperAdmin) {
    return true;
  }

  const permissionKey = `${moduleCode}:${action}`;
  return (GetAuthProfileAccess(profile)?.permissions ?? []).some((permission) => {
    if (typeof permission === "string") {
      return permission === permissionKey;
    }

    if (!permission || typeof permission !== "object") {
      return false;
    }

    const record = permission as { action?: unknown; code?: unknown; permissionCode?: unknown };
    return (record.code ?? record.permissionCode) === moduleCode && record.action === action;
  });
}

/** Whether the active company's plan (with its add-ons) includes the module, regardless of the user's role. */
export function HasAuthProfileEnabledModule(profile: AuthProfile | undefined, moduleCode: string) {
  return GetAuthProfileAccess(profile)?.enabledModules?.includes(moduleCode) ?? false;
}

export function ResolveAuthProfileEffectiveRole(profile: AuthProfile | undefined): AuthEffectiveRole {
  if (profile?.user.systemRole === AuthEffectiveRoleCodes.SuperAdmin) {
    return AuthEffectiveRoleCodes.SuperAdmin;
  }

  if (GetAuthProfileMembershipRole(profile) === AuthMembershipRoleCodes.Admin) {
    return AuthEffectiveRoleCodes.Admin;
  }

  return AuthEffectiveRoleCodes.User;
}
