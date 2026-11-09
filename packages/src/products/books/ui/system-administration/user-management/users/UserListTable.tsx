import { Search } from "lucide-react";
import { UserListTablePaginationStorageKey } from "@gr8books/frontend/products/books/constants/user-management/UserListConstants";
import type { UserRoleRecord } from "@gr8books/frontend/products/books/data/system-administration/user-management/UserManagementData";
import type { UserManagementRecord } from "@gr8books/frontend/products/books/types/user-management/UserManagementTypes";
import { useUserListTable } from "@gr8books/frontend/products/books/hooks/system-administration/user-management/users/useUserList";
import { UserListTableFilters } from "@gr8books/frontend/products/books/ui/system-administration/user-management/users/UserListTableFilters";
import { UserListTableRow } from "@gr8books/frontend/products/books/ui/system-administration/user-management/users/UserListTableRow";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";

export function UserListTable({
	isLoading = false,
	isRoleUpdating = false,
	lastSyncedAt,
	users,
	userRoles,
	onRoleChange,
}: {
	isLoading?: boolean;
	isRoleUpdating?: boolean;
	lastSyncedAt?: number | string | Date | null;
	users: UserManagementRecord[];
	userRoles: UserRoleRecord[];
	onRoleChange: (user: UserManagementRecord, userRoleId: string) => void;
}) {
	const userList = useUserListTable({ users, userRoles });

	return (
		<div className="min-w-0 overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm" data-spotlight-id="users-table">
			<ModuleTable
				variant="embedded"
				density="compact"
				paginationDensity="compact"
				emptyDescription="Try adjusting your filters or search query."
				emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
				emptyTitle="No users found"
				isLoading={isLoading}
				lastSyncedAt={lastSyncedAt}
				minWidthClassName="min-w-[54rem]"
				paginationStorageKey={UserListTablePaginationStorageKey}
				table={userList.table}
				tableTitle="Branch users"
				toolbar={
					<UserListTableFilters
						query={userList.query}
						typeFilter={userList.roleFilter}
						typeOptions={userList.roleOptions}
						onQueryChange={userList.setQuery}
						onResetFilters={userList.resetFilters}
						onTypeFilterChange={userList.setRoleFilter}
					/>
				}
				renderRow={({ id, original }) => (
					<UserListTableRow
						key={id}
						user={original}
						userRoles={userRoles}
						isRoleUpdating={isRoleUpdating}
						onRoleChange={onRoleChange}
					/>
				)}
			/>
		</div>
	);
}
