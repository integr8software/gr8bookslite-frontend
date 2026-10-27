import { useId, useState, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import {
	joinClasses,
	moduleAccentClassNames,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

export type TransactionSectionProps = Omit<ComponentPropsWithoutRef<"section">, "title"> & {
	number?: number | string;
	title: ReactNode;
	actions?: ReactNode;
	flush?: boolean;
	collapsible?: boolean;
	defaultCollapsed?: boolean;
	variant?: "default" | "compact";
};

export function TransactionSection({
	actions,
	children,
	className,
	collapsible = false,
	defaultCollapsed = false,
	flush = false,
	number,
	title,
	variant = "default",
	...props
}: TransactionSectionProps) {
	const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed);
	const contentId = useId();

	if (variant === "compact") {
		return (
			<section
				data-transaction-section=""
				className={joinClasses("min-w-0 overflow-hidden rounded-md border border-darknavy/10 bg-white p-3 shadow-sm shadow-darknavy/5 sm:p-4", className)}
				{...props}
			>
				<header className="mb-3 flex flex-wrap items-center justify-between gap-3 border-b border-darknavy/8 pb-2.5">
					<div className="flex min-w-0 items-center gap-3">
						{number !== undefined ? (
							<span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-skyblue text-center text-sm font-bold leading-none text-white">{number}</span>
						) : null}
						<h2 className="text-sm font-bold text-darknavy">{title}</h2>
					</div>
					{actions ? <div className="flex flex-wrap items-center justify-end gap-1.5">{actions}</div> : null}
				</header>
				{children}
			</section>
		);
	}

	return (
		<section
			data-transaction-section=""
			className={joinClasses(
				"min-w-0 rounded-lg border border-slate-200/90 bg-white shadow-[0_2px_8px_rgba(33,39,56,0.05)]",
				collapsible && isCollapsed && "self-start",
				className,
			)}
			{...props}
		>
			<header className={joinClasses(
				"flex items-center justify-between gap-3 rounded-t-lg border-b border-slate-200/90 bg-slate-50/75",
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
							<span className={joinClasses(
								"grid h-6 w-6 shrink-0 place-items-center rounded-full text-center text-xs font-bold leading-none shadow-sm",
								moduleAccentClassNames.solidBackground,
								moduleAccentClassNames.solidContrastText,
							)}>{number}</span>
						) : null}
						<h2 className="truncate text-base font-bold tracking-[-0.01em] text-darknavy sm:text-[1.05rem]">{title}</h2>
					</button>
				) : (
					<div className="flex min-w-0 items-center justify-center gap-2.5">
						{number !== undefined ? (
							<span className={joinClasses(
								"grid h-7 w-7 shrink-0 place-items-center rounded-full text-center text-sm font-bold leading-none shadow-sm",
								moduleAccentClassNames.solidBackground,
								moduleAccentClassNames.solidContrastText,
							)}>{number}</span>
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
