"use client";

import { Suspense } from "react";
import { Clock3, UserCheck, UserRound, UserX } from "lucide-react";
import { useUserListPage } from "@gr8books/frontend/products/books/hooks/system-administration/user-management/users/useUserListPage";
import { UserListHeader } from "@gr8books/frontend/products/books/ui/system-administration/user-management/users/UserListHeader";
import { UserListTable } from "@gr8books/frontend/products/books/ui/system-administration/user-management/users/UserListTable";
import { UserListSpotlightTutorial } from "@gr8books/frontend/products/books/ui/system-administration/user-management/users/UserListSpotlightTutorial";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";

export function UserListPage() {
  return (
    <Suspense fallback={null}>
      <UserListPageInner />
    </Suspense>
  );
}

function UserListPageInner() {
  const { description, isLoading, isRoleUpdating, lastSyncedAt, onRoleChange, userRoles, users } = useUserListPage();

  return (
    <section className="grid min-w-0 gap-3">
      <UserListSpotlightTutorial />
      <UserListHeader description={description} title="Users" />
      <ModuleStatisticCards compact className="min-w-0 lg:grid-cols-4" isLoading={isLoading} items={[
        { icon: UserRound, label: "Total Users", value: users.length, helper: "Assigned to this branch", tone: "blue" },
        { icon: UserCheck, label: "Active", value: users.filter((user) => user.status === "Active").length, helper: "Active accounts", tone: "emerald" },
        { icon: Clock3, label: "Pending", value: users.filter((user) => user.status === "Pending").length, helper: "Awaiting activation", tone: "amber" },
        { icon: UserX, label: "Inactive", value: users.filter((user) => user.status === "Inactive").length, helper: "Inactive accounts", tone: "slate" },
      ]} />
      <UserListTable
        isLoading={isLoading}
        isRoleUpdating={isRoleUpdating}
        lastSyncedAt={lastSyncedAt}
        users={users}
        userRoles={userRoles}
        onRoleChange={onRoleChange}
      />
    </section>
  );
}
