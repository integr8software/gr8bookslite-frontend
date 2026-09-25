import type { ComponentPropsWithoutRef, ReactNode } from "react";
import {
	joinClasses,
	moduleAccentClassNames,
} from "@/app/src/ui/shared/module/module-table/utils";

export type ModuleSectionProps = ComponentPropsWithoutRef<"section"> & {
	number?: number | string;
	title: ReactNode;
	actions?: ReactNode;
	flush?: boolean;
};

export function ModuleSection({
	actions,
	children,
	className,
	flush = false,
	number,
	title,
	...props
}: ModuleSectionProps) {
	return (
		<section
			className={joinClasses(
				"min-w-0 rounded-lg border border-slate-200/90 bg-white shadow-[0_2px_8px_rgba(33,39,56,0.05)]",
				className,
			)}
			{...props}
		>
			<header className="flex min-h-12 items-center justify-between gap-3 border-b border-slate-200/90 bg-slate-50/75 px-4 py-2.5 sm:px-5">
				<div className="flex min-w-0 items-center justify-center gap-2.5">
					{number !== undefined ? (
						<span
							className={joinClasses(
								"grid h-7 w-7 shrink-0 place-items-center rounded-full text-center text-sm font-bold leading-none shadow-sm",
								moduleAccentClassNames.solidBackground,
								moduleAccentClassNames.solidContrastText,
							)}
						>
							{number}
						</span>
					) : null}
					<h2 className="truncate text-base font-bold tracking-[-0.01em] text-darknavy sm:text-[1.05rem]">{title}</h2>
				</div>
				{actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
			</header>
			<div className={flush ? "" : "p-4 sm:p-5"}>{children}</div>
		</section>
	);
}
