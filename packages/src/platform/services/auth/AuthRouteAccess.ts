import { GetAuthProfileCompanyId, ResolveAuthProfileEffectiveRole } from "@gr8books/frontend/platform/services/auth/AuthProfileAccess";
import { GetPostAuthRedirectPathFromProfile } from "@gr8books/frontend/platform/services/auth/AuthRedirects";
import { AuthEffectiveRoleCodes, AuthMembershipRoleCodes, type AuthProfile } from "@gr8books/frontend/platform/types/auth/AuthTypes";

export const AuthRouteCapabilities = {
  MasterAdministration: "master-administration",
  WorkspaceAdministration: "workspace-administration",
  CompanyWorkspace: "company-workspace",
} as const;

type AuthRouteCapability = (typeof AuthRouteCapabilities)[keyof typeof AuthRouteCapabilities];

type ProtectedRoutePolicy = {
  prefix: string;
  capability: AuthRouteCapability;
};

export type AuthRouteAccessDecision =
  | { status: "allowed" }
  | { status: "checking" }
  | { status: "denied"; redirectPath: string };

// Declare route families once. Individual pages inherit their route family's policy.
const ProtectedRoutePolicies: readonly ProtectedRoutePolicy[] = [
  { prefix: "/master", capability: AuthRouteCapabilities.MasterAdministration },
  { prefix: "/workspace", capability: AuthRouteCapabilities.WorkspaceAdministration },
  { prefix: "/books", capability: AuthRouteCapabilities.CompanyWorkspace },
  { prefix: "/crm", capability: AuthRouteCapabilities.CompanyWorkspace },
  { prefix: "/payroll", capability: AuthRouteCapabilities.CompanyWorkspace },
];

export function ResolveAuthRouteAccess(profile: AuthProfile | undefined, pathname: string): AuthRouteAccessDecision {
  const policy = ProtectedRoutePolicies.find(({ prefix }) => isPathWithin(pathname, prefix));

  if (!policy) {
    return { status: "allowed" };
  }

  if (!profile) {
    return { status: "checking" };
  }

  if (HasAuthRouteCapability(profile, policy.capability)) {
    return { status: "allowed" };
  }

  return {
    status: "denied",
    redirectPath: GetPostAuthRedirectPathFromProfile(profile),
  };
}

export function HasAuthRouteCapability(profile: AuthProfile | undefined, capability: AuthRouteCapability) {
  if (!profile) {
    return false;
  }

  const effectiveRole = ResolveAuthProfileEffectiveRole(profile);

  if (capability === AuthRouteCapabilities.MasterAdministration) {
    return effectiveRole === AuthEffectiveRoleCodes.SuperAdmin;
  }

  if (effectiveRole === AuthEffectiveRoleCodes.SuperAdmin) {
    return false;
  }

  switch (capability) {
    case AuthRouteCapabilities.WorkspaceAdministration:
      return (
        effectiveRole === AuthEffectiveRoleCodes.Admin ||
        profile.companies?.some(
          (company) => company.role === AuthMembershipRoleCodes.Admin && isActiveMembership(company.membershipStatus),
        ) === true
      );
    case AuthRouteCapabilities.CompanyWorkspace:
      return GetAuthProfileCompanyId(profile) != null;
    default:
      return false;
  }
}

// The workspace belongs to a company the user administers; a company they were only added to has none for them.
export function GetOwnWorkspaceCompanyIdToSwitchTo(profile: AuthProfile | undefined): number | null {
  if (!profile || ResolveAuthProfileEffectiveRole(profile) !== AuthEffectiveRoleCodes.User) {
    return null;
  }

  return (
    profile.companies?.find(
      (company) =>
        company.role === AuthMembershipRoleCodes.Admin &&
        isActiveMembership(company.membershipStatus) &&
        company.isCompanyActive !== false,
    )?.companyId ?? null
  );
}

function isActiveMembership(status: string | undefined) {
  return !status || status === "ACTIVE";
}

function isPathWithin(pathname: string, prefix: string) {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}
