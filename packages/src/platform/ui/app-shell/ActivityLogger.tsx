"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { usePathname } from "next/navigation";
import { RecordWorkspaceActivity } from "@gr8books/frontend/platform/services/workspace/audit-logs/WorkspaceAuditLogApi";
import { WorkspaceAuditLogQueryKeys } from "@gr8books/frontend/platform/services/workspace/audit-logs/WorkspaceAuditLogQueryKeys";
import type { MainBranch } from "@gr8books/frontend/platform/types/app-shell/MainLayoutDomainTypes";
import type { MainBreadcrumb } from "@gr8books/frontend/platform/types/app-shell/MainLayoutTypes";

type ActivityLoggerProps = {
	breadcrumbs: MainBreadcrumb[];
	currentBranch?: MainBranch | null;
};

const ActivityLogThrottleMs = 5 * 60 * 1000;
const ActivityLogStoragePrefix = "gr8booksneo.activity-log";

export function ActivityLogger({
	breadcrumbs,
	currentBranch,
}: ActivityLoggerProps) {
	const pathname = usePathname();
	const queryClient = useQueryClient();
	const activityContext = getActivityContext(breadcrumbs, pathname ?? "");
	const moduleName = activityContext.moduleName;
	const recordId = activityContext.recordId;

	useEffect(() => {
		if (!pathname || !moduleName || moduleName === "Module") {
			return;
		}

		const activityKeyVersion = activityContext.isTransactionDetail ? ":transaction-detail-v2" : "";
		const storageKey = `${ActivityLogStoragePrefix}:${pathname}${activityKeyVersion}`;
		const lastLoggedAt = Number(window.sessionStorage.getItem(storageKey) ?? 0);

		if (Date.now() - lastLoggedAt < ActivityLogThrottleMs) {
			return;
		}

		window.sessionStorage.setItem(storageKey, String(Date.now()));

		void RecordWorkspaceActivity({
			branchId: currentBranch?.id,
			branchName: currentBranch?.name,
			description: recordId
				? `${moduleName} record ${recordId} was opened.`
				: undefined,
			entityId: recordId,
			module: moduleName,
			path: pathname,
		}).then(() => {
			if (recordId) {
				void queryClient.invalidateQueries({ queryKey: WorkspaceAuditLogQueryKeys.records() });
			}
		}).catch(() => {
			window.sessionStorage.removeItem(storageKey);
		});
	}, [currentBranch?.id, currentBranch?.name, moduleName, pathname, queryClient, recordId]);

	return null;
}

function getActivityContext(breadcrumbs: MainBreadcrumb[], pathname: string) {
	const labels = breadcrumbs
		.map((breadcrumb) => breadcrumb.label.trim())
		.filter(Boolean);
	const pathSegments = pathname.split("/").filter(Boolean);
	const transactionRoute = getTransactionRouteContext(pathSegments);
	if (transactionRoute) return transactionRoute;

	const recordId = [...labels].reverse().find(isRecordLabel);
	const moduleName =
		[...labels].reverse().find((label) => !isRecordLabel(label)) ?? "Module";

	return {
		moduleName,
		recordId,
		isTransactionDetail: false,
	};
}

function getTransactionRouteContext(pathSegments: string[]) {
	const routes = [
		{ moduleName: "Purchase Order", segments: ["purchasing", "purchase-order"] },
		{ moduleName: "Accounts Payable Voucher", segments: ["accounts-payable", "accounts-payable-voucher"] },
		{ moduleName: "Disbursement Voucher", segments: ["cash-disbursements", "disbursement-voucher"] },
	];

	for (const route of routes) {
		if (!route.segments.every((segment, index) => pathSegments[index] === segment)) continue;

		const actionIndex = pathSegments.findIndex((segment) => segment === "view" || segment === "edit");
		const recordId = actionIndex >= 0 ? pathSegments[actionIndex + 1] : undefined;
		return {
			moduleName: route.moduleName,
			recordId,
			isTransactionDetail: Boolean(recordId),
		};
	}

	return undefined;
}

function isRecordLabel(label: string) {
	return /^\d+$/.test(label);
}
