import { useId, useState, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import {
	joinClasses,
	moduleAccentClassNames,
} from "@/app/src/ui/shared/module/module-table/utils";
import { ModuleTooltip } from "@/app/src/ui/shared/module/feedback/ModuleTooltip";

export type ModuleSectionProps = ComponentPropsWithoutRef<"section"> & {
	number?: number | string;
	title: ReactNode;
	actions?: ReactNode;
	flush?: boolean;
	collapsible?: boolean;
	defaultCollapsed?: boolean;
};

export function ModuleSection({
	actions,
	children,
	className,
	collapsible = true,
	defaultCollapsed = false,
	flush = false,
	number,
	title,
	...props
}: ModuleSectionProps) {
	const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed);
	const contentId = useId();

	return (
		<section
			className={joinClasses(
				"min-w-0 overflow-hidden rounded-lg border border-slate-200/90 bg-white shadow-[0_2px_8px_rgba(33,39,56,0.05)]",
				collapsible && isCollapsed && "self-start",
				className,
			)}
			{...props}
		>
			<header className={joinClasses(
				"relative flex min-h-10 items-center justify-between gap-2 border-b border-slate-200/90 bg-slate-50/75 px-3 py-1.5 sm:px-4",
				collapsible && "pr-10 sm:pr-10",
			)}>
				{collapsible ? (
					<button
						type="button"
						aria-controls={contentId}
						aria-expanded={!isCollapsed}
						onClick={() => setIsCollapsed((collapsed) => !collapsed)}
						className="flex min-w-0 flex-1 items-center gap-2 rounded-sm text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/60"
					>
						{number !== undefined ? (
							<span
								className={joinClasses(
									"grid size-6 shrink-0 place-items-center rounded-full text-center text-xs font-bold leading-none shadow-sm",
									moduleAccentClassNames.solidBackground,
									moduleAccentClassNames.solidContrastText,
								)}
							>
								{number}
							</span>
						) : null}
						<h2 className="truncate text-base font-bold tracking-[-0.01em] text-darknavy">{title}</h2>
					</button>
				) : (
					<div className="flex min-w-0 items-center gap-2">
						{number !== undefined ? (
							<span
								className={joinClasses(
									"grid size-6 shrink-0 place-items-center rounded-full text-center text-xs font-bold leading-none shadow-sm",
									moduleAccentClassNames.solidBackground,
									moduleAccentClassNames.solidContrastText,
								)}
							>
								{number}
							</span>
						) : null}
						<h2 className="truncate text-base font-bold tracking-[-0.01em] text-darknavy">{title}</h2>
					</div>
				)}
				{actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
				{collapsible ? (
					<div className="absolute right-3 top-1/2 -translate-y-1/2">
						<ModuleTooltip position="top" title={isCollapsed ? "Expand section" : "Collapse section"}>
							<button
								type="button"
								aria-controls={contentId}
								aria-expanded={!isCollapsed}
								aria-label={isCollapsed ? "Expand section" : "Collapse section"}
								onClick={() => setIsCollapsed((collapsed) => !collapsed)}
								className="inline-flex size-6 items-center justify-center rounded text-darknavy/55 transition hover:bg-darknavy/5 hover:text-darknavy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/60"
							>
								<ChevronDown className={joinClasses("size-4 transition-transform", isCollapsed && "-rotate-90")} aria-hidden="true" />
							</button>
						</ModuleTooltip>
					</div>
				) : null}
			</header>
			<div
				id={contentId}
				aria-hidden={collapsible && isCollapsed}
				className={flush ? "" : "p-4 sm:p-5"}
				style={collapsible && isCollapsed ? { display: "none" } : undefined}
			>
				{children}
			</div>
		</section>
	);
}
