import type { ReactNode } from "react";

export function ModuleDataEntryHeader({
	actions,
	description,
	entryCountLabel,
	sectionNumber,
	title,
}: {
	actions?: ReactNode;
	description?: string;
	entryCountLabel: string;
	sectionNumber?: number;
	title: ReactNode;
}) {
	return (
		<div className="relative z-50 flex shrink-0 flex-col gap-2 rounded-t-lg border-b border-darknavy/10 bg-white px-3 py-2 lg:flex-row lg:items-center lg:justify-between">
			<div>
				<div className="flex flex-wrap items-center gap-2">
					<div className="flex items-center gap-3 text-base font-semibold text-darknavy">
						{sectionNumber !== undefined ? (
							<span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-skyblue text-center text-sm font-bold leading-none text-white">
								{sectionNumber}
							</span>
						) : null}
						{title}
					</div>
					<span className="inline-flex h-6 items-center rounded-full border border-darknavy/10 bg-offwhite px-2.5 text-[11px] font-semibold text-darknavy/60">
						{entryCountLabel}
					</span>
				</div>
				{description ? (
					<p className="mt-1 text-sm text-darknavy/60">
						{description}
					</p>
				) : null}
			</div>
			{actions ? (
				<div className="flex w-full flex-wrap items-center gap-1.5 lg:w-auto lg:justify-end">
					{actions}
				</div>
			) : null}
		</div>
	);
}
