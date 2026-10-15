import { GetAuthProfileCompanyId, ResolveAuthProfileEffectiveRole } from "@/app/src/platform/auth/services/AuthProfileAccess";
import { GetPostAuthRedirectPathFromProfile } from "@/app/src/platform/auth/services/AuthRedirects";
import { AuthEffectiveRoleCodes, AuthMembershipRoleCodes, type AuthProfile } from "@/app/src/platform/auth/types/AuthTypes";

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
  { prefix: "/accounting", capability: AuthRouteCapabilities.CompanyWorkspace },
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

function isActiveMembership(status: string | undefined) {
  return !status || status === "ACTIVE";
}

function isPathWithin(pathname: string, prefix: string) {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}
