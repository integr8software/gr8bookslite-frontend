"use client";

import { Tags } from "lucide-react";
import {
	WorkspaceVouchersAndCouponsPaginationStorageKey,
	WorkspaceVouchersAndCouponsStatusOptions,
	WorkspaceVouchersAndCouponsTypeOptions,
} from "@gr8books/frontend/platform/constants/workspace/vouchers-and-coupons/WorkspaceVouchersAndCouponsConstants";
import type { useWorkspaceVouchersAndCouponsPage } from "@gr8books/frontend/platform/hooks/workspace/vouchers-and-coupons/useWorkspaceVouchersAndCouponsPage";
import type {
	WorkspaceVouchersAndCouponsRecord,
	WorkspaceVouchersAndCouponsStatusFilter,
	WorkspaceVouchersAndCouponsTypeFilter,
} from "@gr8books/frontend/platform/types/workspace/vouchers-and-coupons/WorkspaceVouchersAndCouponsTypes";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import {
	ModuleTableFilterSelect,
	ModuleTableResetButton,
	ModuleTableSearch,
	ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";
import { WorkspaceVouchersAndCouponsTableRow } from "@gr8books/frontend/platform/ui/workspace/vouchers-and-coupons/WorkspaceVouchersAndCouponsTableRow";

type WorkspaceVouchersAndCouponsTableProps = Pick<
	ReturnType<typeof useWorkspaceVouchersAndCouponsPage>,
	| "query"
	| "resetFilters"
	| "setQuery"
	| "setStatusFilter"
	| "setTypeFilter"
	| "statusFilter"
	| "table"
	| "typeFilter"
>;

export function WorkspaceVouchersAndCouponsTable({
	query,
	resetFilters,
	setQuery,
	setStatusFilter,
	setTypeFilter,
	statusFilter,
	table,
	typeFilter,
}: WorkspaceVouchersAndCouponsTableProps) {
	return (
		<div
			data-spotlight-id="workspace-vouchers-table"
			className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm shadow-darknavy/5"
		>
			<ModuleTable<WorkspaceVouchersAndCouponsRecord>
				variant="embedded"
				emptyDescription="Try a different subscriber, code, type, status, invoice, or owner."
				emptyIcon={<Tags className="h-5 w-5" aria-hidden="true" />}
				emptyTitle="No vouchers or coupons found"
				minWidthClassName="min-w-[98rem]"
				paginationStorageKey={
					WorkspaceVouchersAndCouponsPaginationStorageKey
				}
				table={table}
				toolbar={
					<ModuleTableToolbar
						data-spotlight-id="workspace-vouchers-filters"
						className="lg:grid-cols-[minmax(24rem,2.5fr)_minmax(13rem,1fr)_minmax(13rem,1fr)_minmax(11rem,1fr)]"
					>
						<ModuleTableSearch
							label="Search voucher and coupon assignments"
							value={query}
							onChange={setQuery}
							placeholder="Search companies, codes, invoices, or owners"
						/>
						<ModuleTableFilterSelect
							label="Status"
							value={statusFilter}
							options={WorkspaceVouchersAndCouponsStatusOptions.map(
								(option) => ({
									label: option,
									value: option,
								}),
							)}
							onChange={(value) =>
								setStatusFilter(
									value as WorkspaceVouchersAndCouponsStatusFilter,
								)
							}
						/>
						<ModuleTableFilterSelect
							label="Type"
							value={typeFilter}
							options={WorkspaceVouchersAndCouponsTypeOptions.map(
								(option) => ({
									label: option,
									value: option,
								}),
							)}
							onChange={(value) =>
								setTypeFilter(
									value as WorkspaceVouchersAndCouponsTypeFilter,
								)
							}
						/>
						<ModuleTableResetButton onClick={resetFilters}>
							Reset
						</ModuleTableResetButton>
					</ModuleTableToolbar>
				}
				renderRow={(row) => (
					<WorkspaceVouchersAndCouponsTableRow
						key={row.id}
						record={row.original}
					/>
				)}
			/>
		</div>
	);
}
