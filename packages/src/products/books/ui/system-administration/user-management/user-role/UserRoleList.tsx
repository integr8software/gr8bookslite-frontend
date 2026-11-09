import { Search } from "lucide-react";
import type { Table } from "@tanstack/react-table";
import { UserRoleTablePaginationStorageKey } from "@gr8books/frontend/products/books/constants/user-management/UserManagementConstants";
import type { UserRoleRecord } from "@gr8books/frontend/products/books/data/system-administration/user-management/user-role/UserRoleData";
import { UserRoleTableRow } from "@gr8books/frontend/products/books/ui/system-administration/user-management/user-role/UserRoleTableRow";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import { ModuleTableFilterSelect, ModuleTableResetButton, ModuleTableSearch, ModuleTableToolbar } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";

export function UserRoleList({ baseHref, isLoading, lastSyncedAt, query, statusFilter, table, onQueryChange, onResetFilters, onStatusFilterChange, onStatusChange }: {
  baseHref: string;
  isLoading: boolean;
  lastSyncedAt?: number | string | Date | null;
  query: string;
  statusFilter: string;
  table: Table<UserRoleRecord>;
  onQueryChange: (value: string) => void;
  onResetFilters: () => void;
  onStatusFilterChange: (value: string) => void;
  onStatusChange: (role: UserRoleRecord) => void;
}) {
  return <div className="min-w-0 overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm" data-spotlight-id="user-role-list">
    <ModuleTable
      variant="embedded"
      density="compact"
      paginationDensity="compact"
      emptyDescription="Try adjusting your filters or add a user role."
      emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
      emptyTitle="No user roles found"
      isLoading={isLoading}
      lastSyncedAt={lastSyncedAt}
      minWidthClassName="min-w-[64rem]"
      paginationStorageKey={UserRoleTablePaginationStorageKey}
      table={table}
      tableTitle="User roles"
      toolbar={<ModuleTableToolbar className="!grid-cols-1 !gap-2 rounded-none border-x-0 border-t-0 !p-3 shadow-none sm:!p-3 lg:!grid-cols-[minmax(0,1fr)_auto]">
        <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-[minmax(15rem,2fr)_minmax(11rem,1fr)]">
          <ModuleTableSearch label="Search user roles" value={query} onChange={onQueryChange} placeholder="Search user roles..." />
          <ModuleTableFilterSelect label="Status" value={statusFilter} options={["All", "Active", "Inactive"].map((value) => ({ label: value, value }))} onChange={onStatusFilterChange} />
        </div>
        <div className="lg:w-12">
          <ModuleTableResetButton className="px-2" onClick={onResetFilters}>Reset</ModuleTableResetButton>
        </div>
      </ModuleTableToolbar>}
      renderRow={({ id, original: role }) => <UserRoleTableRow key={id} baseHref={baseHref} role={role} onStatusChange={onStatusChange} />}
    />
  </div>;
}
