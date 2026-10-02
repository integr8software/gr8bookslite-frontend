"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
	getCoreRowModel,
	getPaginationRowModel,
	useReactTable,
	type ColumnDef,
	type PaginationState,
} from "@tanstack/react-table";
import toast from "react-hot-toast";
import {
	getMasterDefaultRoles,
	toggleMasterDefaultRoleStatus,
} from "@/app/src/services/master/default-roles/MasterDefaultRoleService";
import type {
	MasterDefaultRoleRecord,
} from "@/app/src/types/master/default-roles/MasterDefaultRoleTypes";

const InitialPagination: PaginationState = {
	pageIndex: 0,
	pageSize: 10,
};

export type MasterDefaultRoleStatusFilter = "ALL" | "ACTIVE" | "INACTIVE";
export type MasterDefaultRoleApplicabilityFilter =
	| "ALL"
	| "APPLIES_ALL"
	| "APPLIES_NEW"
	| "APPLIES_SELECTED";

const MasterDefaultRoleColumns: ColumnDef<MasterDefaultRoleRecord>[] = [
	{
		accessorKey: "name",
		header: "Role Name",
		enableSorting: false,
		meta: { className: "min-w-[14rem]" },
	},
	{
		id: "systems",
		header: "Systems",
		enableSorting: false,
		meta: { className: "min-w-[13rem]" },
	},
	{
		id: "modules",
		accessorKey: "moduleCount",
		header: "Modules",
		enableSorting: false,
		meta: { className: "w-[8.5rem] whitespace-nowrap text-center" },
	},
	{
		id: "applicability",
		accessorKey: "applicability",
		header: "Applies To",
		enableSorting: false,
		meta: { className: "min-w-[11rem] whitespace-nowrap text-center" },
	},
	{
		id: "companies",
		header: "Companies",
		enableSorting: false,
		meta: { className: "min-w-[13rem] whitespace-nowrap text-left" },
	},
	{
		accessorKey: "status",
		header: "Status",
		enableSorting: false,
		meta: { className: "w-[8.5rem] whitespace-nowrap text-center" },
	},
	{
		id: "actions",
		header: "Actions",
		enableSorting: false,
		meta: { className: "w-[8.5rem] text-center" },
	},
];

export function useMasterDefaultRoleListPage() {
	const [records, setRecords] = useState<MasterDefaultRoleRecord[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [isRefreshing, setIsRefreshing] = useState(false);
	const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);

	const [query, setQuery] = useState("");
	const [systemFilter, setSystemFilter] = useState<string>("ALL");
	const [applicabilityFilter, setApplicabilityFilter] =
		useState<MasterDefaultRoleApplicabilityFilter>("ALL");
	const [statusFilter, setStatusFilter] =
		useState<MasterDefaultRoleStatusFilter>("ALL");
	const [pagination, setPagination] =
		useState<PaginationState>(InitialPagination);

	const refreshRecords = useCallback(() => {
		setIsRefreshing(true);
		try {
			const data = getMasterDefaultRoles();
			setRecords(data);
			setLastSyncedAt(new Date());
		} finally {
			setIsRefreshing(false);
			setIsLoading(false);
		}
	}, []);

	useEffect(() => {
		refreshRecords();
	}, [refreshRecords]);

	const filteredRecords = useMemo(() => {
		const normalizedQuery = query.trim().toLowerCase();

		return records.filter((record) => {
			const matchesStatus =
				statusFilter === "ALL" ||
				(statusFilter === "ACTIVE"
					? record.status === "ACTIVE"
					: record.status === "INACTIVE");

			const matchesSystem =
				systemFilter === "ALL" ||
				record.systemCodes.includes(systemFilter);

			const matchesApplicability =
				applicabilityFilter === "ALL" ||
				(applicabilityFilter === "APPLIES_ALL" &&
					record.applicability === "ALL") ||
				(applicabilityFilter === "APPLIES_NEW" &&
					record.applicability === "NEW_ONLY") ||
				(applicabilityFilter === "APPLIES_SELECTED" &&
					record.applicability === "SELECTED");

			const matchesQuery =
				!normalizedQuery ||
				[
					record.name,
					record.description,
					record.systemNames.join(" "),
					`${record.moduleCount} modules`,
					record.applicability,
					...record.selectedCompanyNames,
				]
					.join(" ")
					.toLowerCase()
					.includes(normalizedQuery);

			return (
				matchesStatus &&
				matchesSystem &&
				matchesApplicability &&
				matchesQuery
			);
		});
	}, [query, records, statusFilter, systemFilter, applicabilityFilter]);

	// eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns table state handlers.
	const table = useReactTable({
		columns: MasterDefaultRoleColumns,
		data: filteredRecords,
		state: { pagination },
		getCoreRowModel: getCoreRowModel(),
		getPaginationRowModel: getPaginationRowModel(),
		onPaginationChange: setPagination,
	});

	const hasActiveFilters =
		query.trim() !== "" ||
		systemFilter !== "ALL" ||
		applicabilityFilter !== "ALL" ||
		statusFilter !== "ALL";

	const resetFilters = useCallback(() => {
		setQuery("");
		setSystemFilter("ALL");
		setApplicabilityFilter("ALL");
		setStatusFilter("ALL");
		setPagination(InitialPagination);
	}, []);

	const toggleRecordStatus = useCallback(
		(record: MasterDefaultRoleRecord) => {
			try {
				const updated = toggleMasterDefaultRoleStatus(record.id);
				setRecords((prev) =>
					prev.map((r) => (r.id === updated.id ? updated : r)),
				);
				toast.success(
					`Default role "${updated.name}" marked as ${updated.status === "ACTIVE" ? "Active" : "Inactive"}.`,
				);
			} catch {
				toast.error("Failed to update default role status.");
			}
		},
		[],
	);

	const summary = useMemo(() => {
		const totalRoles = records.length;
		const activeRoles = records.filter((r) => r.status === "ACTIVE").length;
		const inactiveRoles = totalRoles - activeRoles;
		const systemsSet = new Set(records.flatMap((r) => r.systemCodes));

		return {
			totalRoles,
			activeRoles,
			inactiveRoles,
			systemsCovered: systemsSet.size,
		};
	}, [records]);

	return {
		applicabilityFilter,
		filteredRecords,
		hasActiveFilters,
		isLoading,
		isRefreshing,
		lastSyncedAt,
		pagination,
		query,
		records,
		refreshRecords,
		resetFilters,
		setApplicabilityFilter,
		setPagination,
		setQuery,
		setStatusFilter,
		setSystemFilter,
		statusFilter,
		summary,
		systemFilter,
		table,
		toggleRecordStatus,
	};
}
