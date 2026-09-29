"use client";

import type { ReactNode } from "react";
import { useParams } from "next/navigation";
import { Check, ChevronDown, X } from "lucide-react";
import Link from "next/link";
import { WorkspaceAuditLogsHref } from "@/app/src/constants/workspace/audit-logs/WorkspaceAuditLogConstants";
import { useModuleApprovalAuditActivity } from "@/app/src/hooks/shared/approval-management/useModuleApprovalAuditActivity";
import { joinClasses, moduleAccentClassNames } from "@/app/src/ui/shared/module/module-table/utils";

export type ModuleApprovalTimelineItem = {
	label: string;
	detail?: string;
	active?: boolean;
	completed?: boolean;
	rejected?: boolean;
	timestamp?: string | null;
};

export type ModuleApprovalAuditPanelProps = {
	attachments?: ReactNode;
	approvalDetails?: ReactNode;
	currentApprover?: string;
	approvalLevel?: string;
	remarks?: string;
	onRemarksChange?: (value: string) => void;
	approvalHistory?: ModuleApprovalTimelineItem[];
	auditTrail?: ModuleApprovalTimelineItem[];
	compact?: boolean;
	layout?: "default" | "three-column";
	auditTrailTotalCount?: number;
	auditTrailHref?: string;
	moduleScope?: string;
	moduleName?: string;
	recordId?: string;
};

export function ModuleApprovalAuditPanel({
	attachments,
	approvalDetails: customApprovalDetails,
	approvalHistory = [],
	auditTrail = [],
	approvalLevel = "Level 1",
	currentApprover = "Pending assignment",
	remarks = "",
	onRemarksChange,
	compact = false,
	layout = "default",
	auditTrailTotalCount,
	auditTrailHref,
	moduleScope,
	moduleName,
	recordId,
}: ModuleApprovalAuditPanelProps) {
	const params = useParams();
	const routeRecordId = params?.recordId;
	const effectiveRecordId = recordId ?? (typeof routeRecordId === "string" ? routeRecordId : undefined);
	const activity = useModuleApprovalAuditActivity(moduleScope, moduleName, effectiveRecordId);
	const isUnsavedModule = Boolean(moduleScope && moduleName && !effectiveRecordId);
	const visibleApprovalHistory = activity.enabled
		? activity.approvalHistory
		: isUnsavedModule
			? [{ label: "No approval history", detail: "Approval history will appear after saving." }]
			: approvalHistory;
	const visibleAuditTrail = activity.enabled || isUnsavedModule ? activity.auditTrail : auditTrail;
	const visibleAuditTrailTotalCount = activity.enabled ? activity.auditTrailTotalCount : isUnsavedModule ? 0 : auditTrailTotalCount;
	const visibleAuditTrailHref = auditTrailHref ?? (moduleName ? `${WorkspaceAuditLogsHref}?module=${encodeURIComponent(moduleName)}&dateRange=all` : undefined);
	const hasAttachments = attachments !== undefined && attachments !== null;
	const isThreeColumn = layout === "three-column";
	const defaultApprovalDetails = (
		<div className={`grid min-w-0 rounded-lg ${isThreeColumn ? "grid-cols-1 border-0 bg-transparent p-0" : "border border-slate-200 bg-white sm:grid-cols-2"} ${compact ? "gap-3 p-3" : "gap-5 p-4 sm:p-5"}`}>
			<ReadonlyApprovalField compact={compact} label="Current Approver" value={currentApprover} />
			<ReadonlyApprovalField compact={compact} label="Approval Level" value={approvalLevel} />
			<label className="min-w-0 sm:col-span-2">
				<span className={`block font-semibold text-darknavy/75 ${compact ? "mb-1 text-xs" : "mb-1.5 text-sm"}`}>Remarks</span>
				<textarea
					value={remarks}
					onChange={(event) => onRemarksChange?.(event.target.value)}
					readOnly={!onRemarksChange}
					placeholder="Enter remarks (optional)..."
					maxLength={500}
					className={`w-full resize-none rounded-md border border-slate-200 bg-white px-3 text-darknavy outline-none placeholder:text-darknavy/35 focus:border-[var(--skyblue)] focus:ring-2 focus:ring-[rgb(var(--skyblue-rgb)/0.15)] read-only:bg-slate-100/80 ${compact ? "h-10 py-2 text-xs" : "h-24 py-3 text-sm"}`}
				/>
				<span className="mt-1 block text-right text-[10px] text-darknavy/45">{remarks.length}/500</span>
			</label>
		</div>
	);
	const approvalHistoryPanel = <TimelinePanel verticalLayout={isThreeColumn} title="Approval History" items={visibleApprovalHistory} emptyLabel="No approval activity" />;
	const auditTrailPanel = (
		<TimelinePanel
			verticalLayout={isThreeColumn}
			title="Audit Trail"
			items={visibleAuditTrail}
			emptyLabel="No audit activity"
			activityMarkers
			totalCount={visibleAuditTrailTotalCount}
			auditTrailHref={visibleAuditTrailHref}
		/>
	);

	return (
		<div className={`grid min-w-0 items-stretch ${compact ? "gap-3 p-3" : "gap-5 p-4 sm:p-5"} ${hasAttachments ? (isThreeColumn ? "lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)_minmax(0,0.85fr)]" : "xl:grid-cols-[minmax(26rem,0.95fr)_minmax(0,1.65fr)]") : "xl:grid-cols-1"}`}>
			{hasAttachments ? (
				<div className={`min-w-0 self-start ${isThreeColumn ? "" : "rounded-lg border border-slate-200 bg-white"} ${compact ? (isThreeColumn ? "" : "p-3") : "p-4"}`}>
					<div className="mb-3 text-sm font-semibold text-darknavy/75">Attachments</div>
					{attachments}
				</div>
			) : null}
			{isThreeColumn ? (
				<>
					<div className="min-w-0 lg:border-l lg:border-slate-200 lg:pl-4">
						{approvalHistoryPanel}
					</div>
					<div className="min-w-0 lg:border-l lg:border-slate-200 lg:pl-4">{auditTrailPanel}</div>
					{customApprovalDetails !== undefined ? <div className={joinClasses("min-w-0 lg:border-t lg:border-slate-200 lg:pt-3", hasAttachments ? "lg:col-span-3" : "")}>{customApprovalDetails}</div> : null}
				</>
			) : (
				<div className="grid min-w-0 content-start gap-3 self-start">
					{customApprovalDetails !== undefined ? customApprovalDetails : defaultApprovalDetails}
					<div className={`grid min-w-0 rounded-lg border border-slate-200 bg-white sm:grid-cols-2 ${compact ? "gap-3 p-3" : "gap-5 p-4 sm:p-5"}`}>
						{approvalHistoryPanel}
						{auditTrailPanel}
					</div>
				</div>
			)}
		</div>
	);
}

function ReadonlyApprovalField({ label, value, compact = false, centered = false }: { label: string; value: string; compact?: boolean; centered?: boolean }) {
	return (
		<div className={`min-w-0 ${centered ? "text-center" : ""}`}>
			<div className={`font-semibold text-darknavy/75 ${compact ? "mb-1 text-xs" : "mb-1.5 text-sm"}`}>{label}</div>
			<div className={`truncate rounded-md border border-slate-200 bg-slate-100/80 px-3 font-medium text-darknavy/75 ${compact ? "h-10 py-2 text-xs" : "min-h-11 py-2.5 text-sm"}`}>{value}</div>
		</div>
	);
}

function TimelinePanel({
	title,
	items,
	emptyLabel,
	verticalLayout = false,
	totalCount,
	activityMarkers = false,
	auditTrailHref,
}: {
	title: string;
	items: ModuleApprovalTimelineItem[];
	emptyLabel: string;
	verticalLayout?: boolean;
	totalCount?: number;
	activityMarkers?: boolean;
	auditTrailHref?: string;
}) {
	return (
		<div className={`min-w-0 ${verticalLayout ? "" : "border-l border-slate-200 pl-4"}`}>
			<div className={joinClasses("mb-3 border-b pb-2 text-sm font-bold", moduleAccentClassNames.iconText, "border-[rgb(var(--skyblue-rgb)/0.35)]")}>{title}</div>
			{items.length > 0 ? (
				<ol className="relative ms-3 border-s border-slate-300">
					{items.map((item, index) => (
						<li key={`${item.label}-${index}`} className={joinClasses("mb-4 ms-7 text-darknavy/65 last:mb-0", verticalLayout ? "min-h-10 text-sm leading-5" : "min-h-8 text-xs leading-4")}>
							<span
								className={joinClasses(
									activityMarkers ? "absolute z-10 grid place-items-center rounded-full bg-skyblue ring-4 ring-white" : "absolute z-10 grid place-items-center rounded-full border-2 font-bold leading-none ring-4 ring-white",
									activityMarkers
										? "-start-1.5 h-3 w-3"
										: "-start-3 h-6 w-6 text-xs",
									!activityMarkers && item.completed
										? joinClasses(moduleAccentClassNames.solidBackground, moduleAccentClassNames.solidContrastText, "border-[var(--skyblue)]")
										: !activityMarkers && item.rejected
											? "border-red-500 bg-red-500 text-white"
										: !activityMarkers && item.active
											? joinClasses("isolate bg-white ring-4 ring-white after:absolute after:inset-[-5px] after:-z-10 after:rounded-full after:bg-sky-100/80 after:content-[''] motion-safe:after:animate-ping motion-reduce:after:hidden", moduleAccentClassNames.softBorder, moduleAccentClassNames.iconText)
											: activityMarkers ? "" : "border-slate-300 bg-white text-slate-400",
								)}
							>
								{activityMarkers ? null : item.completed ? <Check className="h-4 w-4" strokeWidth={2.5} /> : item.rejected ? <X className="h-3.5 w-3.5" strokeWidth={2.5} /> : index + 1}
							</span>
							<div className={joinClasses("font-semibold", verticalLayout ? "text-sm" : "", item.rejected ? "text-red-700" : "text-darknavy/80")}>{item.label}</div>
							{item.detail ? <div className={joinClasses("leading-5", verticalLayout ? "text-xs" : "text-[11px] leading-4")}>{item.detail}</div> : null}
							{item.timestamp ? <time className={joinClasses("mt-1 block text-darknavy/45", verticalLayout ? "text-xs" : "text-[10px]")}>{formatTimelineTimestamp(item.timestamp)}</time> : null}
						</li>
					))}
				</ol>
			) : <div className={joinClasses("text-darknavy/45", verticalLayout ? "text-xs" : "text-[10px]")}>{emptyLabel}</div>}
			{title === "Audit Trail" && totalCount !== undefined && totalCount > 6 && auditTrailHref ? (
				<Link
					href={auditTrailHref}
					className="mt-3 inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-sky-700 transition hover:bg-sky-50"
				>
					Show all activity ({totalCount}) <ChevronDown className="h-3.5 w-3.5" />
				</Link>
			) : null}
		</div>
	);
}

function formatTimelineTimestamp(value: string) {
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return value;
	return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(date);
}
