"use client";

import type { ReactNode } from "react";
import { RefreshCw } from "lucide-react";
import { useRealtimeActiveRefresh } from "@gr8books/frontend/platform/hooks/realtime/useRealtimeActiveRefresh";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

type ModuleTableSyncStatusProps = {
	inline?: boolean;
	isSyncing?: boolean;
	lastSyncedAt?: number | string | Date | null;
	showDate?: boolean;
	timestampLabel?: string;
	tableTitle?: ReactNode;
};

export function ModuleTableSyncStatus({
	inline = false,
	isSyncing = false,
	lastSyncedAt,
	showDate = false,
	timestampLabel = "Updated",
	tableTitle,
}: ModuleTableSyncStatusProps) {
	// "Live" is true: the page refetches when anyone in the company saves data.
	useRealtimeActiveRefresh();
	const syncedDate = lastSyncedAt ? new Date(lastSyncedAt) : null;
	const hasValidSyncDate =
		Boolean(syncedDate) && !Number.isNaN(syncedDate?.getTime());

	if (!tableTitle && !isSyncing && !hasValidSyncDate) {
		return null;
	}

	return (
		<div className={joinClasses("flex flex-wrap items-center gap-2", inline ? "" : "justify-between border-b border-darknavy/10 px-3 py-2")}>
			{tableTitle ? (
				<p className="text-sm font-semibold text-darknavy">{tableTitle}</p>
			) : !inline ? (
				<span aria-hidden="true" />
			) : null}
			<div className="flex items-center gap-2 text-xs font-semibold text-darknavy/58">
				<RefreshCw
					className={joinClasses(
						"h-3.5 w-3.5",
						isSyncing ? "animate-spin text-skyblue" : "text-citron",
					)}
					aria-hidden="true"
				/>
				<span>{isSyncing ? "Syncing" : "Live"}</span>
				{syncedDate && !Number.isNaN(syncedDate.getTime()) ? (
					<span className="font-medium text-darknavy/42">
						{timestampLabel} {formatModuleTableSyncTime(syncedDate, showDate)}
					</span>
				) : null}
			</div>
		</div>
	);
}

function formatModuleTableSyncTime(value: Date, showDate: boolean) {
	return new Intl.DateTimeFormat(undefined, {
		...(showDate ? { day: "numeric" as const, month: "short" as const, year: "numeric" as const } : {}),
		hour: "numeric",
		minute: "2-digit",
		second: "2-digit",
	}).format(value);
}
