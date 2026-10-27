"use client";

import { Suspense } from "react";
import { Activity, GitBranch, ListChecks } from "lucide-react";
import { useWorkspaceAuditLogListPage } from "@gr8books/frontend/platform/hooks/workspace/audit-logs/useWorkspaceAuditLogListPage";
import type { WorkspaceAuditLogRecord } from "@gr8books/frontend/platform/types/workspace/audit-logs/WorkspaceAuditLogTypes";
import { ModuleHeader } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { WorkspaceAuditLogTable } from "@gr8books/frontend/platform/ui/workspace/audit-logs/WorkspaceAuditLogTable";
import { WorkspaceAuditLogSpotlightTutorial } from "@gr8books/frontend/platform/ui/workspace/audit-logs/WorkspaceAuditLogSpotlightTutorial";

type WorkspaceAuditLogListPageProps = {
	initialRecords?: WorkspaceAuditLogRecord[];
};

export function WorkspaceAuditLogListPage({
	initialRecords,
}: WorkspaceAuditLogListPageProps) {
	return (
		<Suspense fallback={<div className="min-h-48" />}>
			<WorkspaceAuditLogListPageContent initialRecords={initialRecords} />
		</Suspense>
	);
}

function WorkspaceAuditLogListPageContent({
	initialRecords,
}: WorkspaceAuditLogListPageProps) {
	const page = useWorkspaceAuditLogListPage({ initialRecords });

	return (
		<section className="grid gap-3">
			<WorkspaceAuditLogSpotlightTutorial />
			<div data-spotlight-id="workspace-audit-header">
				<ModuleHeader
					variant="card"
					titleAs="h1"
					eyebrow="Company Administration"
					title="Audit Logs"
					description="Review company activity across branches, workspace users, modules, records, and approval-sensitive actions."
				/>
			</div>
			<div data-spotlight-id="workspace-audit-summary">
				<WorkspaceAuditLogSummary
					branchCount={page.branchCount}
					filteredCount={page.filteredCount}
					recordCount={page.recordCount}
				/>
			</div>
			<WorkspaceAuditLogTable {...page} />
		</section>
	);
}

function WorkspaceAuditLogSummary({
	branchCount,
	filteredCount,
	recordCount,
}: {
	branchCount: number;
	filteredCount: number;
	recordCount: number;
}) {
	const metrics = [
		{
			icon: Activity,
			label: "Matched Logs",
			tone: "bg-skyblue/12 text-darknavy",
			value: filteredCount,
		},
		{
			icon: GitBranch,
			label: "Branches",
			tone: "bg-citron/35 text-darknavy",
			value: branchCount,
		},
		{
			icon: ListChecks,
			label: "Total Logs",
			tone: "bg-offwhite text-darknavy",
			value: recordCount,
		},
	];

	return (
		<div className="grid gap-3 md:grid-cols-3">
			{metrics.map((metric) => {
				const Icon = metric.icon;

				return (
					<article
						key={metric.label}
						className="rounded-lg border border-darknavy/10 bg-white p-4 shadow-sm"
					>
						<div className="flex items-center justify-between gap-3">
							<p className="text-sm font-medium text-darknavy/58">
								{metric.label}
							</p>
							<span
								className={joinClasses(
									"flex h-9 w-9 items-center justify-center rounded-lg",
									metric.tone,
								)}
							>
								<Icon className="h-4 w-4" aria-hidden="true" />
							</span>
						</div>
						<p className="mt-3 text-2xl font-semibold text-darknavy">
							{metric.value}
						</p>
					</article>
				);
			})}
		</div>
	);
}
