import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { ModuleTooltip } from "@/app/src/ui/shared/module/feedback/ModuleTooltip";
import { joinClasses } from "@/app/src/ui/shared/module/module-table/utils";

export function ModuleDataEntryHeader({
	actions,
	collapsible,
	collapseOnHeaderClick,
	contentId,
	description,
	entryCountLabel,
	isCollapsed,
	onToggle,
	sectionNumber,
	title,
}: {
	actions?: ReactNode;
	collapsible?: boolean;
	collapseOnHeaderClick?: boolean;
	contentId?: string;
	description?: string;
	entryCountLabel: string;
	isCollapsed?: boolean;
	onToggle?: () => void;
	sectionNumber?: number;
	title: ReactNode;
}) {
	const heading = (
		<>
			<div className="flex items-center gap-2 text-base font-bold tracking-[-0.01em] text-darknavy">
				{sectionNumber !== undefined ? (
					<span className="grid size-6 shrink-0 place-items-center rounded-full bg-skyblue text-center text-xs font-bold leading-none text-white">
						{sectionNumber}
					</span>
				) : null}
				{title}
			</div>
			{!isCollapsed ? (
				<span className="module-data-entry-count inline-flex h-6 items-center rounded-full border border-darknavy/10 bg-offwhite px-2.5 text-[11px] font-semibold text-darknavy/60">
					{entryCountLabel}
				</span>
			) : null}
		</>
	);

	return (
		<header className={joinClasses(
			"relative z-50 flex min-h-10 shrink-0 flex-col gap-2 border-b border-slate-200/90 bg-slate-50/75 px-3 py-1.5 sm:px-4 lg:flex-row lg:items-center lg:justify-between",
			collapsible && "pr-10 sm:pr-10",
		)}>
			{collapseOnHeaderClick ? (
				<button
					type="button"
					aria-controls={contentId}
					aria-expanded={!isCollapsed}
					aria-label={isCollapsed ? "Expand section" : "Collapse section"}
					onClick={onToggle}
					className="absolute inset-0 z-0 cursor-pointer rounded-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-skyblue/60"
				/>
			) : null}
			<div className={joinClasses("min-w-0 flex-1", collapseOnHeaderClick && "pointer-events-none relative z-10")}>
				<div className="flex w-full min-w-0 flex-wrap items-center gap-2">{heading}</div>
				{description && !isCollapsed ? (
					<p className="mt-1 text-sm text-darknavy/60">
						{description}
					</p>
				) : null}
			</div>
			{actions && !isCollapsed ? (
				<div className={joinClasses(
					"relative z-10 flex w-full flex-wrap items-center gap-1.5 lg:w-auto lg:justify-end",
					collapseOnHeaderClick && "pointer-events-none",
				)}>
					<div className={collapseOnHeaderClick ? "pointer-events-auto" : undefined}>{actions}</div>
				</div>
			) : null}
			{collapsible ? (
				<div className="absolute right-3 top-1/2 z-10 -translate-y-1/2">
					<ModuleTooltip position="top" title={isCollapsed ? "Expand section" : "Collapse section"}>
						<button
							type="button"
							aria-controls={contentId}
							aria-expanded={!isCollapsed}
							aria-label={isCollapsed ? "Expand section" : "Collapse section"}
							onClick={onToggle}
							className="inline-flex size-6 items-center justify-center rounded text-darknavy/55 transition hover:bg-darknavy/5 hover:text-darknavy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/60"
						>
							<ChevronDown className={joinClasses("size-4 transition-transform", isCollapsed && "-rotate-90")} aria-hidden="true" />
						</button>
					</ModuleTooltip>
				</div>
			) : null}
		</header>
	);
}
