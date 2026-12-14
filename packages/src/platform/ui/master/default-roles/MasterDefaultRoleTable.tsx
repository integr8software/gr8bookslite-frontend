"use client";

import { useMemo } from "react";
import { UserCog } from "lucide-react";
import {
	MasterDefaultRoleApplicabilityFilterOptions,
	MasterDefaultRolePaginationStorageKey,
	MasterDefaultRoleStatusFilterOptions,
} from "@gr8books/frontend/platform/constants/master/default-roles/MasterDefaultRoleConstants";
import { MockMasterSystems } from "@gr8books/frontend/platform/data/master/default-roles/MasterDefaultRoleMockData";
import type { useMasterDefaultRoleListPage } from "@gr8books/frontend/platform/hooks/master/default-roles/useMasterDefaultRoleListPage";
import type { MasterDefaultRoleRecord } from "@gr8books/frontend/platform/types/master/default-roles/MasterDefaultRoleTypes";
import { MasterDefaultRoleTableRow } from "@gr8books/frontend/platform/ui/master/default-roles/MasterDefaultRoleTableRow";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import {
	ModuleTableColumnVisibilityButton,
	ModuleTableExportButton,
	type ModuleTableExportColumn,
	ModuleTableFilterSelect,
	ModuleTableResetButton,
	ModuleTableSearch,
	ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";

type MasterDefaultRoleTableProps = Pick<
	ReturnType<typeof useMasterDefaultRoleListPage>,
	| "applicabilityFilter"
	| "filteredRecords"
	| "hasActiveFilters"
	| "isLoading"
	| "isRefreshing"
	| "lastSyncedAt"
	| "query"
	| "records"
	| "refreshRecords"
	| "resetFilters"
	| "setApplicabilityFilter"
	| "setDeletingRecord"
	| "setQuery"
	| "setStatusFilter"
	| "setSyncingRecord"
	| "setSystemFilter"
	| "statusFilter"
	| "systemFilter"
	| "table"
	| "toggleRecordStatus"
>;

const SystemFilterOptions = [
	{ label: "All systems", value: "ALL" },
	...MockMasterSystems.map((s) => ({ label: s.name, value: s.code })),
];

const MasterDefaultRoleExportColumns: ModuleTableExportColumn<MasterDefaultRoleRecord>[] = [
	{
		header: "Role Name",
		value: (record) => record.name,
	},
	{
		header: "Description",
		value: (record) => record.description,
	},
	{
		header: "Systems",
		value: (record) => record.systemNames.join(", "),
	},
	{
		header: "Modules Count",
		value: (record) => `${record.moduleCount} modules`,
	},
	{
		header: "Applies To",
		value: (record) =>
			record.applicability === "ALL"
				? "All Companies"
				: record.applicability === "NEW_ONLY"
					? "New Companies Only"
					: "Selected Companies",
	},
	{
		header: "Selected Companies",
		value: (record) =>
			record.selectedCompanyNames.length > 0
				? record.selectedCompanyNames.join(", ")
				: "—",
	},
	{
		header: "Status",
		value: (record) => record.status,
	},
];

export function MasterDefaultRoleTable({
	applicabilityFilter,
	filteredRecords,
	hasActiveFilters,
	isLoading,
	isRefreshing,
	lastSyncedAt,
	query,
	records,
	refreshRecords,
	resetFilters,
	setApplicabilityFilter,
	setDeletingRecord,
	setQuery,
	setStatusFilter,
	setSyncingRecord,
	setSystemFilter,
	statusFilter,
	systemFilter,
	table,
	toggleRecordStatus,
}: MasterDefaultRoleTableProps) {
	return (
		<ModuleTable<MasterDefaultRoleRecord>
			emptyDescription="Try a different role name, system, applicability, or status."
			emptyIcon={<UserCog className="h-5 w-5" aria-hidden="true" />}
			emptyTitle="No default roles found"
			isLoading={isLoading}
			isSyncing={isRefreshing}
			lastSyncedAt={lastSyncedAt}
			minWidthClassName="min-w-[72rem]"
			pageSizeOptions={[10, 25, 50]}
			paginationLabel="roles"
			paginationStorageKey={MasterDefaultRolePaginationStorageKey}
			table={table}
			tableTitle="Default role records"
			toolbar={
				<ModuleTableToolbar className="!grid-cols-1 !gap-2 rounded-none border-x-0 border-t-0 !p-3 shadow-none sm:!gap-2 sm:!p-3 md:!grid-cols-[minmax(0,1fr)_auto]">
					<div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-[minmax(14rem,1.4fr)_minmax(10rem,1fr)_minmax(11rem,1fr)_minmax(9rem,0.8fr)]">
						<ModuleTableSearch
							label="Search roles"
							value={query}
							onChange={setQuery}
							placeholder="Search roles, systems, or companies"
						/>
						<ModuleTableFilterSelect
							label="System"
							options={SystemFilterOptions}
							value={systemFilter}
							onChange={(value) => setSystemFilter(value)}
						/>
						<ModuleTableFilterSelect
							label="Applies To"
							options={MasterDefaultRoleApplicabilityFilterOptions}
							value={applicabilityFilter}
							onChange={(value) =>
								setApplicabilityFilter(
									value as typeof applicabilityFilter,
								)
							}
						/>
						<ModuleTableFilterSelect
							label="Status"
							options={MasterDefaultRoleStatusFilterOptions}
							value={statusFilter}
							onChange={(value) =>
								setStatusFilter(value as typeof statusFilter)
							}
						/>
					</div>
					<div className="grid grid-cols-3 gap-2 md:w-[10.75rem]">
						<ModuleTableColumnVisibilityButton table={table} />
						<ModuleTableExportButton
							allRows={records}
							columns={MasterDefaultRoleExportColumns}
							fileName="default-roles"
							filteredRows={filteredRecords}
							isFiltered={hasActiveFilters}
							table={table}
							title="Default Roles"
						/>
						<ModuleTableResetButton
							className="px-2"
							isRefreshing={isRefreshing}
							onClick={() => {
								resetFilters();
								refreshRecords();
							}}
						>
							Reset
						</ModuleTableResetButton>
					</div>
				</ModuleTableToolbar>
			}
			renderRow={(row) => (
				<MasterDefaultRoleTableRow
					key={row.original.id}
					row={row}
					onDelete={setDeletingRecord}
					onSyncToCompanies={setSyncingRecord}
					onToggleStatus={toggleRecordStatus}
				/>
			)}
		/>
	);
}
