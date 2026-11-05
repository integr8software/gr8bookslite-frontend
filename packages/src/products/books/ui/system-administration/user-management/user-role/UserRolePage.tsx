"use client";

import { Suspense } from "react";
import Link from "next/link";
import { Plus, ShieldCheck, ShieldOff, Shield } from "lucide-react";
import { UserRoleHref } from "@gr8books/frontend/products/books/constants/user-management/UserManagementConstants";
import { useUserRoleListPage } from "@gr8books/frontend/products/books/hooks/system-administration/user-management/user-role/useUserRoleListPage";
import { UserRoleList } from "@gr8books/frontend/products/books/ui/system-administration/user-management/user-role/UserRoleList";
import { UserRoleSpotlightTutorial } from "@gr8books/frontend/products/books/ui/system-administration/user-management/user-role/UserRoleSpotlightTutorial";
import {
  ModuleHeader,
  moduleHeaderActionClassNames,
} from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";

export function UserRolePage() {
  return (
    <Suspense fallback={null}>
      <UserRolePageInner />
    </Suspense>
  );
}

function UserRolePageInner() {
  const {
    addHref,
    confirmStatusChange,
    description,
    isError,
    isLoading,
    isMutating,
    lastSyncedAt,
    query,
    resetFilters,
    setQuery,
    setStatusFilter,
    statusFilter,
    table,
    pendingNextStatus,
    pendingStatusLabel,
    pendingStatusRole,
    retryLoad,
    setPendingStatusRole,
    userRoles,
  } = useUserRoleListPage();

  return (
    <section className="grid min-w-0 gap-3">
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
              Add User Role
            </Link>
          </>
        }
      />
      <ModuleStatisticCards compact className="min-w-0 md:grid-cols-3" isLoading={isLoading} items={[
        { icon: Shield, label: "Total Roles", value: userRoles.length, helper: "Role templates", tone: "blue" },
        { icon: ShieldCheck, label: "Active", value: userRoles.filter((role) => role.status === "Active").length, helper: "Available for assignment", tone: "emerald" },
        { icon: ShieldOff, label: "Inactive", value: userRoles.filter((role) => role.status === "Inactive").length, helper: "Unavailable for assignment", tone: "slate" },
      ]} />
      {isError ? (
        <div className="grid min-h-48 place-items-center rounded-lg border border-dashed border-darknavy/15 bg-white px-6 py-10 text-center">
          <div>
            <h2 className="text-sm font-semibold text-darknavy">Could not load user roles</h2>
            <p className="mt-1 text-sm text-darknavy/55">Try loading the roles again.</p>
            <button
              type="button"
              className="mt-4 text-sm font-semibold text-darknavy underline underline-offset-4"
              onClick={() => void retryLoad()}
            >
              Retry
            </button>
          </div>
        </div>
      ) : (
        <UserRoleList
          baseHref={UserRoleHref}
          isLoading={isLoading}
          lastSyncedAt={lastSyncedAt}
          query={query}
          statusFilter={statusFilter}
          table={table}
          onQueryChange={setQuery}
          onResetFilters={resetFilters}
          onStatusFilterChange={setStatusFilter}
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
        onConfirm={confirmStatusChange}
      />
    </section>
  );
}
