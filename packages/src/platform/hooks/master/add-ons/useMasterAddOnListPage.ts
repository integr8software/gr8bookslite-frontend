"use client";

import { useMemo, useState } from "react";
import {
	getCoreRowModel,
	getPaginationRowModel,
	useReactTable,
	type ColumnDef,
	type PaginationState,
} from "@tanstack/react-table";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
	MasterAddOnTableColumns,
	MasterAddOnAllFilterValue,
	type MasterAddOnStatusFilterValue,
} from "@gr8books/frontend/platform/constants/master/add-ons/MasterAddOnConstants";
import { useMasterAddOnsQuery } from "@gr8books/frontend/platform/hooks/master/add-ons/useMasterAddOnsQuery";
import { updateMasterAddOnStatus } from "@gr8books/frontend/platform/services/master/add-ons/MasterAddOnApi";
import { MasterAddOnQueryKeys } from "@gr8books/frontend/platform/services/master/add-ons/MasterAddOnQueryKeys";
import type {
	MasterAddOnRecord,
	MasterAddOnTableColumnKey,
} from "@gr8books/frontend/platform/types/master/add-ons/MasterAddOnTypes";

const InitialPagination: PaginationState = {
	pageIndex: 0,
	pageSize: 5,
};

export function useMasterAddOnListPage() {
	const [query, setQuery] = useState("");
	const [statusFilter, setStatusFilter] =
		useState<MasterAddOnStatusFilterValue>(MasterAddOnAllFilterValue);
	const [pagination, setPagination] =
		useState<PaginationState>(InitialPagination);

	const queryClient = useQueryClient();
	const addOnsQuery = useMasterAddOnsQuery();
	const records = useMemo(() => addOnsQuery.data?.addOns ?? [], [addOnsQuery.data]);
	const usageAddOns = addOnsQuery.data?.usageAddOns ?? [];
	const statusMutation = useMutation({
		mutationFn: updateMasterAddOnStatus,
		onSuccess: async (result) => {
			await queryClient.invalidateQueries({ queryKey: MasterAddOnQueryKeys.all });
			toast.success(result.message);
		},
		onError: (error: Error) => {
			toast.error(error.message || "Unable to update add-on status.");
		},
	});

	const filteredRecords = useMemo(() => {
		const normalizedQuery = query.trim().toLowerCase();

		return records.filter(
			(record) =>
				(statusFilter === MasterAddOnAllFilterValue || record.status === statusFilter) &&
				(!normalizedQuery ||
					[
						record.name,
						record.code,
						record.description,
						record.status,
						`${record.pricing.monthlyPrice}`,
						`${record.pricing.yearlyPrice}`,
					]
						.join(" ")
						.toLowerCase()
						.includes(normalizedQuery)),
		);
	}, [query, records, statusFilter]);

	const columns = useMemo<ColumnDef<MasterAddOnRecord>[]>(
		() =>
			MasterAddOnTableColumns.map((column) => {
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
		const activeAddOns = records.filter(
			(record) => record.status === "Active",
		).length;
		const inactiveAddOns = records.filter(
			(record) => record.status === "Inactive",
		).length;
		const linkedModules = new Set(
			records.flatMap((record) => record.moduleCodes),
		).size;

		return {
			activeAddOns,
			inactiveAddOns,
			linkedModules,
			totalAddOns: records.length,
		};
	}, [records]);

	function toggleRecordStatus(recordId: string) {
		const record = [...records, ...usageAddOns].find((candidate) => candidate.id === recordId);

		if (!record) {
			return;
		}

		statusMutation.mutate({
			recordId,
			status: record.status === "Active" ? "Inactive" : "Active",
		});
	}

	function resetFilters() {
		setQuery("");
		setStatusFilter(MasterAddOnAllFilterValue);
		setPagination((current) => ({ ...current, pageIndex: 0 }));
	}

	return {
		filteredRecords,
		hasActiveFilters:
			query.trim().length > 0 || statusFilter !== MasterAddOnAllFilterValue,
		isLoading: addOnsQuery.isLoading,
		isRefreshing: addOnsQuery.isFetching && !addOnsQuery.isLoading,
		lastSyncedAt: addOnsQuery.dataUpdatedAt,
		query,
		records,
		resetFilters,
		setQuery,
		setStatusFilter,
		statusFilter,
		summary,
		table,
		toggleRecordStatus,
		usageAddOns,
	};
}

function createColumn(
	key: MasterAddOnTableColumnKey,
	label: string,
	className: string,
): ColumnDef<MasterAddOnRecord> {
	if (key === "pricing") {
		return {
			id: key,
			accessorFn: (record) =>
				`PHP ${record.pricing.monthlyPrice.toFixed(2)} / month`,
			header: label,
			enableSorting: false,
			meta: { className },
		};
	}

	if (key === "modules") {
		return {
			id: key,
			accessorFn: (record) => `${record.moduleCodes.length} module(s)`,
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
