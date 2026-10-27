"use client";

import type { ReactNode } from "react";
import { Check, ChevronDown, X } from "lucide-react";
import Link from "next/link";
import { useTransactionAuditTrail } from "@gr8books/frontend/shared/hooks/audit-logs/useTransactionAuditTrail";
import { joinClasses, moduleAccentClassNames } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

export type ModuleApprovalTimelineItem = {
	label: string;
	detail?: string;
	active?: boolean;
	completed?: boolean;
	rejected?: boolean;
	timestamp?: string | null;
};

const MaxVisibleAuditTrailItems = 4;

type ModuleApprovalAuditPanelProps = {
	moduleScope?: string;
	moduleName?: string;
	recordId?: string;
	isUnsaved?: boolean;
	attachments?: ReactNode;
	approvalDetails?: ReactNode;
	currentApprover?: string;
	approvalLevel?: string;
	remarks?: string;
	onRemarksChange?: (value: string) => void;
	approvalHistory?: ModuleApprovalTimelineItem[];
	auditTrail?: ModuleApprovalTimelineItem[];
	compact?: boolean;
	showApprovalDetails?: boolean;
	layout?: "default" | "three-column";
	auditTrailTotalCount?: number;
	auditTrailHref?: string;
};

export function ModuleApprovalAuditPanel({
	moduleName,
	recordId,
	isUnsaved = false,
	attachments,
	approvalDetails: customApprovalDetails,
	approvalHistory = [],
	auditTrail = [],
	approvalLevel = "Level 1",
	currentApprover = "Pending assignment",
	remarks = "",
	onRemarksChange,
	compact = false,
	showApprovalDetails = true,
	layout = "three-column",
	auditTrailTotalCount,
	auditTrailHref,
}: ModuleApprovalAuditPanelProps) {
	const workspaceAudit = useTransactionAuditTrail(moduleName ?? "", recordId);
	const displayedAuditTrail = moduleName && recordId ? workspaceAudit.timeline : auditTrail;
	const displayedAuditTotalCount = moduleName && recordId ? workspaceAudit.total : auditTrailTotalCount;
	const hasAttachments = attachments !== undefined && attachments !== null;
	const isThreeColumn = layout === "three-column";
	const approvalFields = (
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
	const approvalHistoryPanel = <ModuleApprovalHistory verticalLayout={isThreeColumn} items={approvalHistory} isUnsaved={isUnsaved} />;
	const auditTrailPanel = (
		<TimelinePanel
			verticalLayout={isThreeColumn}
			title="Audit Trail"
			items={displayedAuditTrail}
			emptyLabel="No audit activity"
			activityMarkers
			totalCount={displayedAuditTotalCount}
			auditTrailHref={auditTrailHref}
		/>
	);

	return (
		<div className={`grid min-w-0 items-stretch ${compact ? "gap-3 p-3" : "gap-5 p-4 sm:p-5"} ${hasAttachments ? (isThreeColumn ? "xl:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)_minmax(0,0.85fr)]" : "xl:grid-cols-[minmax(26rem,0.95fr)_minmax(0,1.65fr)]") : isThreeColumn ? "xl:grid-cols-2" : "xl:grid-cols-1"}`}>
			{hasAttachments ? (
				<div className={`min-w-0 self-start ${isThreeColumn ? "" : "rounded-lg border border-slate-200 bg-white"} ${compact ? (isThreeColumn ? "" : "p-3") : "p-4"}`}>
					<div className="mb-3 text-sm font-semibold text-darknavy/75">Attachments</div>
					{attachments}
				</div>
			) : null}
			{isThreeColumn ? (
				<>
					<div className="grid min-w-0 content-start gap-4 xl:border-l xl:border-slate-200 xl:pl-4">
						{customApprovalDetails}
						{approvalHistoryPanel}
					</div>
					<div className="min-w-0 xl:border-l xl:border-slate-200 xl:pl-4">{auditTrailPanel}</div>
				</>
			) : (
				<div className="grid min-w-0 content-start gap-3 self-start">
					{showApprovalDetails ? (customApprovalDetails ?? approvalFields) : null}
					<div className={`grid min-w-0 rounded-lg border border-slate-200 bg-white sm:grid-cols-2 ${compact ? "gap-3 p-3" : "gap-5 p-4 sm:p-5"}`}>
						{approvalHistoryPanel}
						{auditTrailPanel}
					</div>
				</div>
			)}
		</div>
	);
}

export function ModuleApprovalHistory({ items = [], isUnsaved = false, verticalLayout = false }: { items?: ModuleApprovalTimelineItem[]; isUnsaved?: boolean; verticalLayout?: boolean }) {
	return <TimelinePanel
		verticalLayout={verticalLayout}
		title="Approval History"
		items={isUnsaved ? [{ label: "Request not saved", detail: "Approval history will appear after saving.", active: true }] : items}
		emptyLabel="No approval activity"
	/>;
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
	const visibleItems = title === "Audit Trail" ? getRecentAuditTrailItems(items) : items;
	const formattedItems = title === "Audit Trail"
		? visibleItems.map((item) => ({ ...item, label: formatAuditTrailLabel(item.label) }))
		: visibleItems;

	return (
		<div className={`min-w-0 ${verticalLayout ? "" : "border-l border-slate-200 pl-4"}`}>
			<div className={joinClasses("mb-3 border-b pb-2 font-bold", verticalLayout ? "text-base" : "text-sm", moduleAccentClassNames.iconText, "border-[rgb(var(--skyblue-rgb)/0.35)]")}>{title}</div>
			{formattedItems.length > 0 ? (
				<ol className="relative ms-3 border-s border-slate-300">
					{formattedItems.map((item, index) => (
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
			{title === "Audit Trail" && totalCount !== undefined && totalCount > MaxVisibleAuditTrailItems && auditTrailHref ? (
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

function getRecentAuditTrailItems(items: ModuleApprovalTimelineItem[]) {
	if (items.length <= MaxVisibleAuditTrailItems) return items;

	const allItemsHaveTimestamps = items.every(
		(item) => item.timestamp && Number.isFinite(Date.parse(item.timestamp)),
	);
	if (!allItemsHaveTimestamps) return items.slice(-MaxVisibleAuditTrailItems);

	return [...items]
		.sort((first, second) => Date.parse(first.timestamp!) - Date.parse(second.timestamp!))
		.slice(-MaxVisibleAuditTrailItems);
}

function formatAuditTrailLabel(label: string) {
	if (label !== label.toUpperCase()) return label;

	const sentence = label.replaceAll("_", " ").toLowerCase();
	return sentence.replace(/(^|[.!?]\s+)\w/, (match) => match.toUpperCase());
}

function formatTimelineTimestamp(value: string) {
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return value;
	return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(date);
}
