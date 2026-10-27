"use client";

import { useMemo, useState } from "react";
import {
	getCoreRowModel,
	getPaginationRowModel,
	useReactTable,
	type ColumnDef,
	type PaginationState,
} from "@tanstack/react-table";
import toast from "react-hot-toast";
import {
	MasterPlanAndPackageAllFilterValue,
	MasterPlanAndPackageTableColumns,
	type MasterPlanAndPackageScopeFilterValue,
	type MasterPlanAndPackageStatusFilterValue,
} from "@gr8books/frontend/platform/constants/master/plan-and-packages/MasterPlanAndPackageConstants";
import {
	formatMasterPlanAndPackageScalePricing,
	formatMasterPlanAndPackagePricing,
	formatMasterPlanAndPackageScope,
	getMasterPlanAndPackageFeatureLabels,
} from "@gr8books/frontend/platform/data/master/plan-and-packages/MasterPlanAndPackageData";
import { useMasterPlanAndPackagesQuery } from "@gr8books/frontend/platform/hooks/master/plan-and-packages/useMasterPlanAndPackagesQuery";
import type {
	MasterPlanAndPackageRecord,
	MasterPlanAndPackageTableColumnKey,
} from "@gr8books/frontend/platform/types/master/plan-and-packages/MasterPlanAndPackageTypes";

const InitialPagination: PaginationState = {
	pageIndex: 0,
	pageSize: 5,
};

export function useMasterPlanAndPackageListPage() {
	const [query, setQuery] = useState("");
	const [scopeFilter, setScopeFilter] =
		useState<MasterPlanAndPackageScopeFilterValue>(MasterPlanAndPackageAllFilterValue);
	const [statusFilter, setStatusFilter] =
		useState<MasterPlanAndPackageStatusFilterValue>(MasterPlanAndPackageAllFilterValue);
	const [pagination, setPagination] =
		useState<PaginationState>(InitialPagination);
	const plansQuery = useMasterPlanAndPackagesQuery();
	const records = useMemo(() => plansQuery.data?.plans ?? [], [plansQuery.data]);
	const filteredRecords = useMemo(() => {
		const normalizedQuery = query.trim().toLowerCase();

		return records.filter((record) =>
			(statusFilter === MasterPlanAndPackageAllFilterValue || record.status === statusFilter) &&
			(scopeFilter === MasterPlanAndPackageAllFilterValue || record.scope === scopeFilter) &&
			(!normalizedQuery ||
				[
					record.name,
					record.code,
					record.description,
					record.status,
					formatMasterPlanAndPackageScope(record.scope),
					record.trialDays > 0 ? `${record.trialDays} trial days` : "",
					formatMasterPlanAndPackagePricing(record.pricing),
					formatMasterPlanAndPackageScalePricing(record.scalePricing),
					...getMasterPlanAndPackageFeatureLabels(record.featureIds),
				]
					.join(" ")
					.toLowerCase()
					.includes(normalizedQuery)),
		);
	}, [query, records, scopeFilter, statusFilter]);
	const columns = useMemo<ColumnDef<MasterPlanAndPackageRecord>[]>(
		() =>
			MasterPlanAndPackageTableColumns.map((column) => {
				if (!("key" in column)) {
					return {
						id: "actions",
						header: column.label,
						enableSorting: false,
						meta: { className: column.className },
					};
				}

				return createColumn(column.key, column.label, column.className);
			}),
		[],
	);
	// eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns table state handlers.
	const table = useReactTable({
		columns,
		data: filteredRecords,
		state: {
			pagination,
		},
		getCoreRowModel: getCoreRowModel(),
		getPaginationRowModel: getPaginationRowModel(),
		onPaginationChange: setPagination,
	});
	const summary = useMemo(() => {
		const activePlans = records.filter(
			(record) => record.status === "Active",
		).length;
		const draftPlans = records.filter(
			(record) => record.status === "Draft",
		).length;
		const inactivePlans = records.filter(
			(record) => record.status === "Inactive",
		).length;
		const addOnScalePlans = records.filter((record) =>
			Object.values(record.scalePricing).some(
				(scaleRule) => scaleRule.addOnPrice > 0,
			),
		).length;
		const enabledModules = new Set(
			records.flatMap((record) => record.featureIds),
		).size;

		return {
			activePlans,
			addOnScalePlans,
			draftPlans,
			enabledModules,
			inactivePlans,
			totalPlans: records.length,
		};
	}, [records]);

	function toggleRecordStatus(recordId: string) {
		const record = records.find((candidate) => candidate.id === recordId);

		if (!record) {
			return;
		}

		toast("Status update is not connected yet. Open Edit for plan changes.");
	}

	function resetFilters() {
		setQuery("");
		setScopeFilter(MasterPlanAndPackageAllFilterValue);
		setStatusFilter(MasterPlanAndPackageAllFilterValue);
		setPagination((current) => ({ ...current, pageIndex: 0 }));
	}

	return {
		filteredRecords,
		hasActiveFilters:
			query.trim().length > 0 ||
			scopeFilter !== MasterPlanAndPackageAllFilterValue ||
			statusFilter !== MasterPlanAndPackageAllFilterValue,
		isLoading: plansQuery.isLoading,
		isRefreshing: plansQuery.isFetching && !plansQuery.isLoading,
		lastSyncedAt: plansQuery.dataUpdatedAt,
		query,
		records,
		resetFilters,
		scopeFilter,
		setQuery,
		setScopeFilter,
		setStatusFilter,
		statusFilter,
		summary,
		table,
		toggleRecordStatus,
	};
}

function createColumn(
	key: MasterPlanAndPackageTableColumnKey,
	label: string,
	className: string,
): ColumnDef<MasterPlanAndPackageRecord> {
	if (key === "pricing") {
		return {
			id: key,
			accessorFn: (record) =>
				formatMasterPlanAndPackagePricing(record.pricing),
			header: label,
			enableSorting: false,
			meta: { className },
		};
	}

	return {
		accessorKey: key,
		header: label,
		enableSorting: false,
		meta: { className },
	};
}
