"use client";

import { useState } from "react";

import {
	CalendarClock,
	Plus,
	Upload,
	ShieldCheck,
	UserRoundCheck,
	UsersRound,
} from "lucide-react";
import {
	ApproverAssignmentTypeOptions,
	ApproverCoverageStatusOptions,
	ApproverSetupAllStatusesFilter,
	ApproverSetupAllTypesFilter,
} from "@gr8books/frontend/products/books/constants/system-administration/user-management/approver-setup/ApproverSetupConstants";
import { useApproverSetupPage } from "@gr8books/frontend/products/books/hooks/system-administration/user-management/approver-setup/useApproverSetupPage";
import type {
	ApproverAssignmentType,
	ApproverCoverageStatus,
	ApproverSetupRecord,
} from "@gr8books/frontend/products/books/types/system-administration/user-management/approver-setup/ApproverSetupTypes";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { ModuleHeader } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import {
	ModuleTableFilterSelect,
	ModuleTableSearch,
	ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";
import { ApproverSetupDrawer } from "./ApproverSetupDrawer";
import { ApproverSetupImportDialog } from "./ApproverSetupImportDialog";
import { ApproverSetupSummaryTile } from "./ApproverSetupSummaryTile";
import { ApproverSetupTableRow } from "./ApproverSetupTableRow";

export function ApproverSetupPage() {
	const page = useApproverSetupPage();
	const [importOpen, setImportOpen] = useState(false);

	return (
		<section className="grid gap-5">
			<ModuleHeader
				variant="panel"
				titleAs="h1"
				title="Approver Setup"
				description="Assign users as level-based, no-condition, or temporary approvers before they are used in approval workflows."
				eyebrow={
					<>
						<UserRoundCheck
							className="h-3.5 w-3.5"
							aria-hidden="true"
						/>
						User management
					</>
				}
			/>

			<div className="grid gap-3 md:grid-cols-3">
				<ApproverSetupSummaryTile
					icon={ShieldCheck}
					label="Active approvers"
					value={page.activeCount}
					helper={`${page.records.length} total assignments`}
				/>
				<ApproverSetupSummaryTile
					icon={CalendarClock}
					label="Temporary coverage"
					value={page.temporaryCount}
					helper={`${page.expiringCount} ending soon`}
				/>
				<ApproverSetupSummaryTile
					icon={UsersRound}
					label="Approval levels"
					value={page.levelCount}
					helper="Configured level names"
				/>
			</div>

			<ModuleTable<ApproverSetupRecord>
				emptyDescription="Adjust the search or filters to see more approver assignments."
				emptyIcon={
					<UserRoundCheck className="h-5 w-5" aria-hidden="true" />
				}
				emptyTitle="No approver assignments found"
				lastSyncedAt="2026-07-08T08:45:31"
				maxHeightClassName="max-h-[34rem]"
				minWidthClassName="min-w-[70rem]"
				pageSizeOptions={[5, 10, 15]}
				paginationLabel="assignments"
				paginationStorageKey="approver-setup-assignments"
				table={page.table}
				tableTitle="Approver assignments"
				toolbar={
					<ApproverSetupToolbar
						query={page.query}
						statusFilter={page.statusFilter}
						typeFilter={page.typeFilter}
						onAdd={page.openAddDrawer}
						onImport={() => setImportOpen(true)}
						onQueryChange={page.setQuery}
						onStatusFilterChange={page.setStatusFilter}
						onTypeFilterChange={page.setTypeFilter}
					/>
				}
				renderRow={(row) => (
					<ApproverSetupTableRow
						key={row.id}
						record={row.original}
						onDelete={page.setPendingDelete}
						onEdit={page.openEditDrawer}
						onToggleStatus={page.toggleAssignmentStatus}
					/>
				)}
			/>

			<ApproverSetupDrawer
				editingRecordId={page.drawerState?.record?.id}
				formValues={page.formValues}
				isOpen={Boolean(page.drawerState)}
				moduleOptions={page.moduleOptions}
				mode={page.drawerState?.mode ?? "add"}
				onChange={page.setFormValues}
				onClose={page.closeDrawer}
				onSave={page.saveAssignment}
				records={page.records}
				selectedModuleScopes={page.selectedModuleScopes}
				onSelectedModuleScopesChange={page.setSelectedModuleScopes}
				users={page.drawerApproverUsers}
				validationMessage={page.drawerError}
			/>

			{importOpen ? <ApproverSetupImportDialog
				isOpen={importOpen}
				onClose={() => setImportOpen(false)}
				onImportAssignment={page.importAssignment}
				records={page.records}
				users={page.approverUsers}
				modules={page.moduleOptions}
			/> : null}

			<AppDialog
				isOpen={Boolean(page.pendingDelete)}
				title="Delete approver assignment?"
				description={`This will remove ${page.pendingDelete?.levelName ?? "the selected level"} from approver setup.`}
				confirmLabel="Delete Assignment"
				tone="danger"
				onCancel={() => page.setPendingDelete(null)}
				onConfirm={page.deleteAssignment}
			/>
		</section>
	);
}

function ApproverSetupToolbar({
	onAdd,
	onImport,
	onQueryChange,
	onStatusFilterChange,
	onTypeFilterChange,
	query,
	statusFilter,
	typeFilter,
}: {
	onAdd: () => void;
	onImport: () => void;
	onQueryChange: (value: string) => void;
	onStatusFilterChange: (
		value:
			| ApproverCoverageStatus
			| typeof ApproverSetupAllStatusesFilter,
	) => void;
	onTypeFilterChange: (
		value: ApproverAssignmentType | typeof ApproverSetupAllTypesFilter,
	) => void;
	query: string;
	statusFilter:
		| ApproverCoverageStatus
		| typeof ApproverSetupAllStatusesFilter;
	typeFilter: ApproverAssignmentType | typeof ApproverSetupAllTypesFilter;
}) {
	return (
		<ModuleTableToolbar className="lg:grid-cols-[minmax(18rem,2fr)_minmax(11rem,0.8fr)_minmax(11rem,0.8fr)_minmax(16rem,1fr)]">
			<ModuleTableSearch
				label="Search approver assignments"
				placeholder="Search by approver, scope, or condition"
				value={query}
				onChange={onQueryChange}
			/>
			<ModuleTableFilterSelect
				label="Type"
				value={typeFilter}
				options={[
					{
						label: ApproverSetupAllTypesFilter,
						value: ApproverSetupAllTypesFilter,
					},
					...ApproverAssignmentTypeOptions.map((type) => ({
						label: type,
						value: type,
					})),
				]}
				onChange={(value) =>
					onTypeFilterChange(
						value as
							| ApproverAssignmentType
							| typeof ApproverSetupAllTypesFilter,
					)
				}
			/>
			<ModuleTableFilterSelect
				label="Status"
				value={statusFilter}
				options={[
					{
						label: ApproverSetupAllStatusesFilter,
						value: ApproverSetupAllStatusesFilter,
					},
					...ApproverCoverageStatusOptions.map((status) => ({
						label: status,
						value: status,
					})),
				]}
				onChange={(value) =>
					onStatusFilterChange(
						value as
							| ApproverCoverageStatus
							| typeof ApproverSetupAllStatusesFilter,
					)
				}
			/>
			<div className="flex gap-2"><button
				type="button"
				onClick={onImport}
				className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-lg border border-darknavy/15 bg-white px-3 text-sm font-semibold text-darknavy hover:bg-darknavy/5"
			><Upload className="h-4 w-4" aria-hidden="true" />Import</button><button
				type="button"
				onClick={onAdd}
				className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-skyblue px-3 text-sm font-semibold text-white shadow-sm shadow-skyblue/20 transition hover:bg-skyblue/90 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-skyblue/20"
			>
				<Plus className="h-4 w-4" aria-hidden="true" />
				Assign Approver
			</button></div>
		</ModuleTableToolbar>
	);
}
