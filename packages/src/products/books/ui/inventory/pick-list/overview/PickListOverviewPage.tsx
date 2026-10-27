"use client";

import Link from "next/link";
import {
	Ban,
	CheckCircle2,
	Clock3,
	Download,
	ListChecks,
	PackageCheck,
	Plus,
	Search,
	Upload,
	XCircle,
} from "lucide-react";
import {
	countPickListsByStatus,
	formatPickListDate,
	formatPickListPercentage,
} from "@gr8books/frontend/products/books/data/inventory/pick-list/PickListData";
import {
	PickListHref,
	PickListStatusFilterOptions,
	PickListTablePaginationStorageKey,
} from "@gr8books/frontend/products/books/constants/inventory/pick-list/PickListConstants";
import {
	usePickListStore,
	usePickListTable,
} from "@gr8books/frontend/products/books/hooks/inventory/pick-list/usePickList";
import type {
	PickListRecord,
	PickListStatus,
} from "@gr8books/frontend/products/books/types/inventory/pick-list/PickListTypes";
import { DateRangePicker } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";
import {
	ModuleActionMenu,
	type ModuleActionMenuItem,
} from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";
import {
	ModuleHeader,
	moduleHeaderActionClassNames,
} from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import {
	ModuleTableFilterSelect,
	ModuleTableResetButton,
	ModuleTableSearch,
	ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { PickListRecordActions } from "@gr8books/frontend/products/books/ui/inventory/pick-list/overview/PickListRecordActions";

export function PickListOverviewPage() {
	const { pickLists, lastSyncedAt, updatePickListStatus } = usePickListStore();
	const tableState = usePickListTable(pickLists);

	return (
		<section className="grid gap-3">
			<ModuleHeader
				variant="panel"
				titleAs="h1"
				title="Pick List"
				description="Prepare driver, cluster, delivery, and Party Code pick list entries."
				eyebrow={
					<>
						<ListChecks className="h-3.5 w-3.5" aria-hidden="true" />
						Inventory
					</>
				}
				actions={<PickListHeaderActions />}
			/>

			<PickListMetrics records={pickLists} />

			<ModuleTable
				emptyDescription="Try a different transaction number, cluster, reference, or status."
				emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
				emptyTitle="No pick lists matched"
				minWidthClassName="min-w-[74rem]"
				paginationLabel="entries"
				paginationStorageKey={PickListTablePaginationStorageKey}
				lastSyncedAt={lastSyncedAt}
				pageSizeOptions={[5, 10, 15, 20, 25, 50]}
				table={tableState.table}
				tableTitle="Pick list entries"
				toolbar={
					<ModuleTableToolbar className="xl:grid-cols-[minmax(18rem,2fr)_minmax(14rem,1fr)_minmax(12rem,1fr)_auto]">
						<ModuleTableSearch
							label="Search Pick Lists"
							value={tableState.query}
							onChange={tableState.setQuery}
							placeholder="Search by trans no., cluster, or reference"
						/>
						<DateRangePicker
							label="Date Range"
							value={tableState.dateRange}
							onChange={tableState.setDateRange}
						/>
						<ModuleTableFilterSelect
							label="Status"
							value={tableState.statusFilter}
							options={PickListStatusFilterOptions}
							onChange={(value) =>
								tableState.setStatusFilter(
									value as Parameters<typeof tableState.setStatusFilter>[0],
								)
							}
						/>
						<ModuleTableResetButton onClick={tableState.resetFilters} />
					</ModuleTableToolbar>
				}
				renderRow={({ id, original }) => (
					<tr
						key={id}
						className="module-table-row border-b border-darknavy/8 last:border-b-0"
					>
						<td className="px-4 py-4 font-semibold text-skyblue">
							{original.transactionNo}
						</td>
						<td className="px-4 py-4">{formatPickListDate(original.deliveryDate)}</td>
						<td className="px-4 py-4">{original.cluster}</td>
						<td className="px-4 py-4">{original.referenceNo}</td>
						<td className="px-4 py-4 font-semibold text-darknavy">
							{original.totalLines}
						</td>
						<td className="px-4 py-4">
							<PickListStatusBadge status={original.status} />
						</td>
						<td className="px-4 py-4 text-center">
							<PickListRecordActions
								record={original}
								onUpdateStatus={updatePickListStatus}
							/>
						</td>
					</tr>
				)}
			/>
		</section>
	);
}

function PickListHeaderActions() {
	return (
		<>
			<div className="flex lg:hidden">
				<ModuleActionMenu
					className="[&>button]:h-10 [&>button]:w-10"
					items={PickListOverflowItems}
					label="Pick List actions"
				/>
			</div>
			<div className="hidden items-center gap-2 lg:flex">
				<button type="button" className={moduleHeaderActionClassNames.secondary}>
					<Upload className="h-4 w-4" aria-hidden="true" />
					Upload
				</button>
				<button type="button" className={moduleHeaderActionClassNames.secondary}>
					<Download className="h-4 w-4" aria-hidden="true" />
					Export
				</button>
			</div>
			<Link
				href={`${PickListHref}/add`}
				className={moduleHeaderActionClassNames.primary}
			>
				<Plus className="h-4 w-4" aria-hidden="true" />
				Start New Pick List
			</Link>
		</>
	);
}

const PickListOverflowItems = [
	{ icon: Upload, label: "Upload", onSelect: () => undefined, type: "button" },
	{ icon: Download, label: "Export", onSelect: () => undefined, type: "button" },
] satisfies ModuleActionMenuItem[];

function PickListMetrics({ records }: { records: PickListRecord[] }) {
	const draftCount = countPickListsByStatus(records, "Draft");
	const postedCount = countPickListsByStatus(records, "Posted");
	const disapprovedCount = countPickListsByStatus(records, "Disapproved");
	const forApprovalCount = countPickListsByStatus(records, "For Approval");
	const cancelledCount = countPickListsByStatus(records, "Cancelled");

	return (
		<ModuleStatisticCards
			className="2xl:grid-cols-6"
			items={[
				{
					label: "Total Pick Lists",
					value: records.length,
					summary: "All time",
					icon: ListChecks,
					iconClassName: "bg-skyblue/20 text-skyblue",
				},
				{
					label: "Draft",
					value: draftCount,
					summary: formatPickListPercentage(draftCount, records.length),
					icon: Clock3,
					iconClassName: "bg-emerald-50 text-emerald-700",
				},
				{
					label: "For Approval",
					value: forApprovalCount,
					summary: formatPickListPercentage(forApprovalCount, records.length),
					icon: Clock3,
					iconClassName: "bg-offwhite text-darknavy",
				},
				{
					label: "Posted",
					value: postedCount,
					summary: formatPickListPercentage(postedCount, records.length),
					icon: CheckCircle2,
					iconClassName: "bg-citron/25 text-darknavy",
				},
				{
					label: "Disapproved",
					value: disapprovedCount,
					summary: formatPickListPercentage(disapprovedCount, records.length),
					icon: XCircle,
					iconClassName: "bg-coralpink/15 text-coralpink",
				},
				{
					label: "Cancelled",
					value: cancelledCount,
					summary: formatPickListPercentage(cancelledCount, records.length),
					icon: Ban,
					iconClassName: "bg-skyblue/15 text-skyblue",
				},
			]}
		/>
	);
}

function PickListStatusBadge({ status }: { status: PickListStatus }) {
	const Icon = statusIconByStatus[status];

	return (
		<span
			className={joinClasses(
				"inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold",
				statusClassNameByStatus[status],
			)}
		>
			<Icon className="h-3.5 w-3.5" aria-hidden="true" />
			{status}
		</span>
	);
}

const statusIconByStatus = {
	Cancelled: Ban,
	Disapproved: XCircle,
	Draft: Clock3,
	"For Approval": Clock3,
	Posted: PackageCheck,
} satisfies Record<PickListStatus, typeof CheckCircle2>;

const statusClassNameByStatus = {
	Cancelled: "bg-darknavy/10 text-darknavy/70",
	Disapproved: "bg-coralpink/15 text-coralpink",
	Draft: "bg-offwhite text-darknavy/70",
	"For Approval": "bg-offwhite text-darknavy",
	Posted: "bg-citron/25 text-darknavy",
} satisfies Record<PickListStatus, string>;
