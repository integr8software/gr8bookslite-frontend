"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
	type ColumnDef,
	type PaginationState,
	type SortingState,
	getCoreRowModel,
	getPaginationRowModel,
	getSortedRowModel,
	useReactTable,
} from "@tanstack/react-table";
import { AuditTrailTableColumns } from "@gr8books/frontend/products/books/constants/system-administration/audit-trail/AuditTrailConstants";
import {
	AuditTrailModuleOptions,
	mapWorkspaceAuditRecord,
} from "@gr8books/frontend/products/books/data/system-administration/audit-trail/AuditTrailData";
import {
	formatAuditTrailCreatedAt,
} from "@gr8books/frontend/products/books/services/system-administration/audit-trail/AuditTrailFormatters";
import { GetWorkspaceAuditLogs } from "@gr8books/frontend/platform/services/workspace/audit-logs/WorkspaceAuditLogApi";
import { WorkspaceAuditLogQueryKeys } from "@gr8books/frontend/platform/services/workspace/audit-logs/WorkspaceAuditLogQueryKeys";
import type {
	AuditTrailAction,
	AuditTrailDateRange,
	AuditTrailRecord,
	AuditTrailTableColumnKey,
} from "@gr8books/frontend/products/books/types/system-administration/audit-trail/AuditTrailTypes";

const AllAuditTrailFilterValue = "all";

export function useAuditTrailListPage() {
	const recordsQuery = useQuery({
		queryKey: WorkspaceAuditLogQueryKeys.records(),
		queryFn: GetWorkspaceAuditLogs,
		refetchInterval: 5000,
		staleTime: 0,
	});
	const records = useMemo(() => (recordsQuery.data ?? []).map(mapWorkspaceAuditRecord), [recordsQuery.data]);
	const moduleOptions = useMemo(() => {
		const knownKeys = new Set(AuditTrailModuleOptions.map((option) => option.key));
		const additional = records
			.filter((record) => !knownKeys.has(record.moduleKey))
			.map((record) => ({ key: record.moduleKey, label: record.module }));
		return [...AuditTrailModuleOptions, ...Array.from(new Map(additional.map((option) => [option.key, option])).values())];
	}, [records]);
	const [query, setQuery] = useState("");
	const [moduleFilter, setModuleFilter] = useState(AllAuditTrailFilterValue);
	const [actionFilter, setActionFilter] = useState<AuditTrailAction | typeof AllAuditTrailFilterValue>(
		AllAuditTrailFilterValue,
	);
	const [dateRangeFilter, setDateRangeFilter] =
		useState<AuditTrailDateRange>("30d");
	const [pagination, setPagination] = useState<PaginationState>({
		pageIndex: 0,
		pageSize: 10,
	});
	const [sorting, setSorting] = useState<SortingState>([
		{ id: "createdAt", desc: true },
	]);
	const filteredRecords = useMemo(() => {
		const normalizedQuery = query.trim().toLowerCase();

		return records.filter((record) => {
			if (moduleFilter !== AllAuditTrailFilterValue && record.moduleKey !== moduleFilter) {
				return false;
			}

			if (actionFilter !== AllAuditTrailFilterValue && record.action !== actionFilter) {
				return false;
			}

			if (!isWithinDateRange(record.createdAt, dateRangeFilter)) {
				return false;
			}

			if (!normalizedQuery) {
				return true;
			}

			return [
				record.action,
				record.actorName,
				record.actorRole,
				record.branchName,
				record.description,
				record.entityId,
				record.entityType,
				record.ipAddress,
				record.module,
			]
				.join(" ")
				.toLowerCase()
				.includes(normalizedQuery);
		});
	}, [actionFilter, dateRangeFilter, moduleFilter, query, records]);
	const columns = useMemo<ColumnDef<AuditTrailRecord>[]>(
		() =>
			AuditTrailTableColumns.map((column) =>
				createAuditTrailColumn({
					className: column.className,
					header: column.label,
					key: column.key,
				}),
			),
		[],
	);

	// eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns table state handlers.
	const table = useReactTable({
		data: filteredRecords,
		columns,
		state: {
			pagination,
			sorting,
		},
		onPaginationChange: setPagination,
		onSortingChange: setSorting,
		getCoreRowModel: getCoreRowModel(),
		getPaginationRowModel: getPaginationRowModel(),
		getSortedRowModel: getSortedRowModel(),
	});

	function handleQueryChange(value: string) {
		setQuery(value);
		table.setPageIndex(0);
	}

	function handleModuleFilterChange(value: string) {
		setModuleFilter(value);
		table.setPageIndex(0);
	}

	function handleActionFilterChange(value: AuditTrailAction | typeof AllAuditTrailFilterValue) {
		setActionFilter(value);
		table.setPageIndex(0);
	}

	function handleDateRangeFilterChange(value: AuditTrailDateRange) {
		setDateRangeFilter(value);
		table.setPageIndex(0);
	}

	return {
		actionFilter,
		dateRangeFilter,
		filteredCount: filteredRecords.length,
		handleActionFilterChange,
		handleDateRangeFilterChange,
		handleModuleFilterChange,
		handleQueryChange,
		isLoading: recordsQuery.isLoading,
		isError: recordsQuery.isError,
		lastSyncedAt: recordsQuery.dataUpdatedAt,
		moduleFilter,
		moduleOptions,
		matchedModuleCount: new Set(
			filteredRecords.map((record) => record.moduleKey),
		).size,
		query,
		recordCount: records.length,
		table,
	};
}


function isWithinDateRange(createdAt: string, dateRange: AuditTrailDateRange) {
	if (dateRange === AllAuditTrailFilterValue) {
		return true;
	}

	const rangeHours: Record<Exclude<AuditTrailDateRange, typeof AllAuditTrailFilterValue>, number> = {
		"24h": 24,
		"7d": 24 * 7,
		"30d": 24 * 30,
	};
	const minimumTimestamp =
		Date.now() - rangeHours[dateRange] * 60 * 60 * 1000;

	return new Date(createdAt).getTime() >= minimumTimestamp;
}

function createAuditTrailColumn({
	className,
	header,
	key,
}: {
	className: string;
	header: string;
	key: AuditTrailTableColumnKey;
}): ColumnDef<AuditTrailRecord> {
	if (key === "createdAt") {
		return {
			id: key,
			header,
			accessorFn: (record) => formatAuditTrailCreatedAt(record.createdAt),
			sortingFn: "alphanumeric",
			meta: { className },
		};
	}

	return {
		accessorKey: key,
		header,
		sortingFn: "alphanumeric",
		meta: { className },
	};
}
