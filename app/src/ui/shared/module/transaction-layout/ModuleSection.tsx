import { useId, useState, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import {
	joinClasses,
	moduleAccentClassNames,
} from "@/app/src/ui/shared/module/module-table/utils";

export type ModuleSectionProps = Omit<ComponentPropsWithoutRef<"section">, "title"> & {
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
	collapsible = false,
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
				"min-w-0 rounded-lg border border-slate-200/90 bg-white shadow-[0_2px_8px_rgba(33,39,56,0.05)]",
				collapsible && isCollapsed && "self-start",
				className,
			)}
			{...props}
		>
			<header className={joinClasses(
				"flex items-center justify-between gap-3 border-b border-slate-200/90 bg-slate-50/75",
				collapsible ? "min-h-10 px-3 py-1.5 sm:px-4" : "min-h-12 px-4 py-2.5 sm:px-5",
			)}>
				{collapsible ? (
					<button
						type="button"
						aria-controls={contentId}
						aria-expanded={!isCollapsed}
						onClick={() => setIsCollapsed((collapsed) => !collapsed)}
						className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
					>
						{number !== undefined ? (
							<span
								className={joinClasses(
								joinClasses("grid shrink-0 place-items-center rounded-full text-center font-bold leading-none shadow-sm", collapsible ? "h-6 w-6 text-xs" : "h-7 w-7 text-sm"),
									moduleAccentClassNames.solidBackground,
									moduleAccentClassNames.solidContrastText,
								)}
							>
								{number}
							</span>
						) : null}
						<h2 className="truncate text-base font-bold tracking-[-0.01em] text-darknavy sm:text-[1.05rem]">{title}</h2>
					</button>
				) : (
					<div className="flex min-w-0 items-center justify-center gap-2.5">
						{number !== undefined ? (
							<span
								className={joinClasses(
								joinClasses("grid shrink-0 place-items-center rounded-full text-center font-bold leading-none shadow-sm", collapsible ? "h-6 w-6 text-xs" : "h-7 w-7 text-sm"),
									moduleAccentClassNames.solidBackground,
									moduleAccentClassNames.solidContrastText,
								)}
							>
								{number}
							</span>
						) : null}
						<h2 className="truncate text-base font-bold tracking-[-0.01em] text-darknavy sm:text-[1.05rem]">{title}</h2>
					</div>
				)}
				{actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
				{collapsible ? (
					<button
						type="button"
						aria-controls={contentId}
						aria-expanded={!isCollapsed}
						aria-label={isCollapsed ? "Expand section" : "Collapse section"}
						onClick={() => setIsCollapsed((collapsed) => !collapsed)}
						className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-darknavy/55 transition hover:bg-offwhite"
					>
						<ChevronDown className={joinClasses("h-4 w-4 transition-transform", isCollapsed && "-rotate-90")} aria-hidden="true" />
					</button>
				) : null}
			</header>
			<div
				id={contentId}
				aria-hidden={collapsible && isCollapsed}
				className={flush ? "" : "p-4 sm:p-5"}
				style={collapsible && isCollapsed ? { height: 0, overflow: "hidden", padding: 0, visibility: "hidden" } : undefined}
			>
				{children}
			</div>
		</section>
	);
}
