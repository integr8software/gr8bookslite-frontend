"use client";

import { Megaphone } from "lucide-react";
import {
	MasterAnnouncementPaginationStorageKey,
	MasterAnnouncementStateFilterOptions,
} from "@gr8books/frontend/platform/constants/master/announcements/MasterAnnouncementConstants";
import type { useMasterAnnouncementListPage } from "@gr8books/frontend/platform/hooks/master/announcements/useMasterAnnouncementListPage";
import type { MasterAnnouncementRecord } from "@gr8books/frontend/platform/types/master/announcements/MasterAnnouncementTypes";
import { MasterAnnouncementTableRow } from "@gr8books/frontend/platform/ui/master/announcements/MasterAnnouncementTableRow";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import {
	ModuleTableFilterSelect,
	ModuleTableResetButton,
	ModuleTableSearch,
	ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";

type MasterAnnouncementTableProps = Pick<
	ReturnType<typeof useMasterAnnouncementListPage>,
	| "isLoading"
	| "isRefreshing"
	| "lastSyncedAt"
	| "query"
	| "refreshRecords"
	| "resetFilters"
	| "setPendingDeleteRecord"
	| "setQuery"
	| "setStateFilter"
	| "stateFilter"
	| "table"
>;

export function MasterAnnouncementTable({
	isLoading,
	isRefreshing,
	lastSyncedAt,
	query,
	refreshRecords,
	resetFilters,
	setPendingDeleteRecord,
	setQuery,
	setStateFilter,
	stateFilter,
	table,
}: MasterAnnouncementTableProps) {
	return (
		<ModuleTable<MasterAnnouncementRecord>
			emptyDescription="Try a different search or state, or create a new announcement."
			emptyIcon={<Megaphone className="h-5 w-5" aria-hidden="true" />}
			emptyTitle="No announcements found"
			isLoading={isLoading}
			isSyncing={isRefreshing}
			lastSyncedAt={lastSyncedAt}
			minWidthClassName="min-w-[64rem]"
			pageSizeOptions={[10, 25, 50]}
			paginationLabel="announcements"
			paginationStorageKey={MasterAnnouncementPaginationStorageKey}
			table={table}
			tableTitle="Announcement records"
			toolbar={
				<ModuleTableToolbar className="!grid-cols-1 !gap-2 rounded-none border-x-0 border-t-0 !p-3 shadow-none sm:!gap-2 sm:!p-3 md:!grid-cols-[minmax(0,1fr)_auto]">
					<div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-[minmax(14rem,1.4fr)_minmax(10rem,1fr)]">
						<ModuleTableSearch
							label="Search announcements"
							value={query}
							onChange={setQuery}
							placeholder="Search title or message"
						/>
						<ModuleTableFilterSelect
							label="State"
							options={MasterAnnouncementStateFilterOptions}
							value={stateFilter}
							onChange={(value) => setStateFilter(value as typeof stateFilter)}
						/>
					</div>
					<div className="md:w-[4rem]">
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
			renderRow={(row) => <MasterAnnouncementTableRow key={row.original.id} row={row} onDeleteRecord={setPendingDeleteRecord} />}
		/>
	);
}
