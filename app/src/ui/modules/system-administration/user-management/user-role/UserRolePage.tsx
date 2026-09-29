"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { Plus, ShieldCheck } from "lucide-react";
import { UserRoleHref } from "@/app/src/constants/modules/user-management/UserManagementConstants";
import {
  getNextUserStatus,
  type UserRoleRecord,
} from "@/app/src/data/modules/system-administration/user-management/UserManagementData";
import { useBranchUserRoleContext } from "@/app/src/hooks/modules/system-administration/user-management/user-role/useBranchUserRoleContext";
import { useBranchUserRoles } from "@/app/src/hooks/modules/system-administration/user-management/user-role/useBranchUserRoles";
import { useUpdateBranchUserRoleStatus } from "@/app/src/hooks/modules/system-administration/user-management/user-role/useUpdateBranchUserRoleStatus";
import { UserRoleEmptyState } from "@/app/src/ui/modules/system-administration/user-management/user-role/UserRoleEmptyState";
import { UserRoleList } from "@/app/src/ui/modules/system-administration/user-management/user-role/UserRoleList";
import { UserRoleLoading } from "@/app/src/ui/modules/system-administration/user-management/user-role/UserRoleLoading";
import { UserRoleSpotlightTutorial } from "@/app/src/ui/modules/system-administration/user-management/user-role/UserRoleSpotlightTutorial";
import {
  ModuleHeader,
  moduleHeaderActionClassNames,
} from "@/app/src/ui/shared/module/layout/ModuleHeader";
import { AppDialog } from "@/app/src/ui/shared/app/AppDialog";

export function UserRolePage() {
  return (
    <Suspense fallback={null}>
      <UserRolePageInner />
    </Suspense>
  );
}

function UserRolePageInner() {
  const {
    accessToken,
    branchId,
    branchName,
    companyName,
    isLoadingBranchContext,
  } = useBranchUserRoleContext();
  const [pendingStatusRole, setPendingStatusRole] =
    useState<UserRoleRecord | null>(null);
  const userRolesQuery = useBranchUserRoles({ accessToken, branchId });
  const statusMutation = useUpdateBranchUserRoleStatus(branchId, () =>
    setPendingStatusRole(null),
  );
  const pendingNextStatus = pendingStatusRole
    ? getNextUserStatus(pendingStatusRole.status)
    : "Inactive";
  const pendingStatusLabel =
    pendingNextStatus === "Inactive" ? "Set as Inactive" : "Set as Active";

  function handleConfirmStatusChange() {
    if (!pendingStatusRole) {
      return;
    }

    statusMutation.mutate({
      role: pendingStatusRole,
      nextStatus: pendingNextStatus,
    });
  }

  const userRoles = userRolesQuery.data ?? [];
  const isLoading = isLoadingBranchContext || userRolesQuery.isLoading;
  const isMutating = statusMutation.isPending;
  const addHref = `${UserRoleHref}/add`;
  const description =
    branchName && companyName
      ? `Maintain access role templates for ${branchName} in ${companyName}.`
      : "Maintain access role templates for the active branch.";

  return (
    <section className="grid gap-5">
      <UserRoleSpotlightTutorial />
      <ModuleHeader
        variant="panel"
        data-spotlight-id="user-role-header"
        titleAs="h1"
        title="User Roles"
        description={description}
        eyebrow={
          <>
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            User management
          </>
        }
        actions={
          <>
            <Link
              href={addHref}
              data-spotlight-id="user-role-add"
              className={`${moduleHeaderActionClassNames.primary} max-sm:w-full`}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add Type
            </Link>
          </>
        }
      />
      {isLoading ? (
        <UserRoleLoading />
      ) : userRoles.length === 0 ? (
        <UserRoleEmptyState />
      ) : (
        <UserRoleList
          baseHref={UserRoleHref}
          icon={ShieldCheck}
          items={userRoles}
          onStatusChange={setPendingStatusRole}
        />
      )}
      <AppDialog
        isOpen={Boolean(pendingStatusRole)}
        isPending={isMutating}
        title={
          pendingNextStatus === "Inactive"
            ? "Set user role as inactive?"
            : "Set user role as active?"
        }
        description={`This will mark ${
          pendingStatusRole?.name ?? "the selected role"
        } as ${pendingNextStatus.toLowerCase()} while keeping the role available for reference.`}
        confirmLabel={pendingStatusLabel}
        tone={pendingNextStatus === "Inactive" ? "danger" : "success"}
        onCancel={() => setPendingStatusRole(null)}
        onConfirm={handleConfirmStatusChange}
      />
    </section>
  );
}
