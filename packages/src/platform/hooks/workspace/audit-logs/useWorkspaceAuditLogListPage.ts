"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
	getCoreRowModel,
	getPaginationRowModel,
	getSortedRowModel,
	useReactTable,
	type ColumnDef,
	type PaginationState,
	type SortingState,
} from "@tanstack/react-table";
import { useQuery } from "@tanstack/react-query";
import { WorkspaceAuditLogTableColumns } from "@gr8books/frontend/platform/constants/workspace/audit-logs/WorkspaceAuditLogConstants";
import {
	formatWorkspaceAuditLogCreatedAt,
	getWorkspaceAuditLogBranchOptions,
	getWorkspaceAuditLogModuleOptions,
	queryWorkspaceAuditLogRecords,
} from "@gr8books/frontend/platform/data/workspace/audit-logs/WorkspaceAuditLogData";
import { GetWorkspaceAuditLogs } from "@gr8books/frontend/platform/services/workspace/audit-logs/WorkspaceAuditLogApi";
import { WorkspaceAuditLogQueryKeys } from "@gr8books/frontend/platform/services/workspace/audit-logs/WorkspaceAuditLogQueryKeys";
import type {
	WorkspaceAuditLogAction,
	WorkspaceAuditLogDateRange,
	WorkspaceAuditLogFilters,
	WorkspaceAuditLogRecord,
	WorkspaceAuditLogTableColumnKey,
} from "@gr8books/frontend/platform/types/workspace/audit-logs/WorkspaceAuditLogTypes";

const InitialPagination: PaginationState = {
	pageIndex: 0,
	pageSize: 5,
};

const AllAuditLogFilterValue = "all";

const InitialFilters: WorkspaceAuditLogFilters = {
	action: AllAuditLogFilterValue,
	branchId: AllAuditLogFilterValue,
	dateRange: "30d",
	module: AllAuditLogFilterValue,
	query: "",
};
const EmptyWorkspaceAuditLogRecords: WorkspaceAuditLogRecord[] = [];
const WorkspaceAuditLogRealtimeRefetchIntervalMs = 5000;

export function useWorkspaceAuditLogListPage({
	initialRecords = EmptyWorkspaceAuditLogRecords,
}: {
	initialRecords?: WorkspaceAuditLogRecord[];
} = {}) {
	const searchParams = useSearchParams();
	const requestedModule = searchParams.get("module");
	const requestedDateRange = searchParams.get("dateRange");
	const initialFilters: WorkspaceAuditLogFilters = {
		...InitialFilters,
		module: requestedModule ?? InitialFilters.module,
		dateRange: isWorkspaceAuditLogDateRange(requestedDateRange)
			? requestedDateRange
			: InitialFilters.dateRange,
	};
	const [filters, setFilters] =
		useState<WorkspaceAuditLogFilters>(initialFilters);
	const [pagination, setPagination] =
		useState<PaginationState>(InitialPagination);
	const [sorting, setSorting] = useState<SortingState>([
		{ id: "createdAt", desc: true },
	]);
	const recordsQuery = useQuery({
		queryKey: WorkspaceAuditLogQueryKeys.records(),
		queryFn: GetWorkspaceAuditLogs,
		initialData: initialRecords,
		initialDataUpdatedAt: 0,
		refetchInterval: WorkspaceAuditLogRealtimeRefetchIntervalMs,
		refetchOnReconnect: true,
		refetchOnWindowFocus: true,
		staleTime: 0,
	});
	const records = recordsQuery.data ?? EmptyWorkspaceAuditLogRecords;
	const queryResult = useMemo(
		() => queryWorkspaceAuditLogRecords(filters, records),
		[filters, records],
	);
	const columns = useMemo<ColumnDef<WorkspaceAuditLogRecord>[]>(
		() =>
			WorkspaceAuditLogTableColumns.map((column) =>
				createWorkspaceAuditLogColumn(
					column.key,
					column.label,
					column.className,
				),
			),
		[],
	);

	// eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns table state handlers.
	const table = useReactTable({
		columns,
		data: queryResult.records,
		state: {
			pagination,
			sorting,
		},
		getCoreRowModel: getCoreRowModel(),
		getPaginationRowModel: getPaginationRowModel(),
		getSortedRowModel: getSortedRowModel(),
		onPaginationChange: setPagination,
		onSortingChange: setSorting,
	});
	const branchCount = new Set(
		queryResult.records.map((record) => record.branchId),
	).size;

	function updateFilters(nextFilters: Partial<WorkspaceAuditLogFilters>) {
		setFilters((current) => ({ ...current, ...nextFilters }));
		setPagination((current) => ({ ...current, pageIndex: 0 }));
	}

	function resetFilters() {
		setFilters(InitialFilters);
		setPagination((current) => ({ ...current, pageIndex: 0 }));
	}

	return {
		actionFilter: filters.action,
		branchFilter: filters.branchId,
		branchOptions: getWorkspaceAuditLogBranchOptions(records),
		branchCount,
		dateRangeFilter: filters.dateRange,
		filteredCount: queryResult.totalMatched,
		isError: recordsQuery.isError,
		isSyncing: recordsQuery.isFetching && !recordsQuery.isLoading,
		isLoading: recordsQuery.isLoading,
		lastSyncedAt: recordsQuery.dataUpdatedAt,
		moduleFilter: filters.module,
		moduleOptions: getWorkspaceAuditLogModuleOptions(records),
		query: filters.query,
		recordCount: records.length,
		resetFilters,
		table,
		setActionFilter: (action: WorkspaceAuditLogAction | typeof AllAuditLogFilterValue) =>
			updateFilters({ action }),
		setBranchFilter: (branchId: string) => updateFilters({ branchId }),
		setDateRangeFilter: (dateRange: WorkspaceAuditLogDateRange) =>
			updateFilters({ dateRange }),
		setModuleFilter: (module: string) => updateFilters({ module }),
		setQuery: (query: string) => updateFilters({ query }),
	};
}

function isWorkspaceAuditLogDateRange(
	value: string | null,
): value is WorkspaceAuditLogDateRange {
	return value === AllAuditLogFilterValue || value === "24h" || value === "7d" || value === "30d";
}

function createWorkspaceAuditLogColumn(
	key: WorkspaceAuditLogTableColumnKey,
	label: string,
	className: string,
): ColumnDef<WorkspaceAuditLogRecord> {
	if (key === "createdAt") {
		return {
			id: key,
			accessorFn: (record) => formatWorkspaceAuditLogCreatedAt(record.createdAt),
			header: label,
			sortingFn: (rowA, rowB) =>
				new Date(rowA.original.createdAt).getTime() -
				new Date(rowB.original.createdAt).getTime(),
			meta: { className },
		};
	}

	return {
		accessorKey: key,
		header: label,
		sortingFn: "alphanumeric",
		meta: { className },
	};
}
