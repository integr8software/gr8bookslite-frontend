import Link from "next/link";
import { Eye, GripVertical, MoreVertical } from "lucide-react";
import { ModuleSection } from "@/app/src/ui/shared/module/transaction-layout/ModuleSection";

export type ModuleReferenceRow = {
	moduleRefNo: string;
	displayRefNo?: string;
	href?: string;
	otherRefNo?: string;
	sourceModule?: string;
	referenceDate?: string;
	onView?: () => void;
};

type ModuleReferenceTableProps = {
	rows: ModuleReferenceRow[];
	number?: number | string;
	title?: string;
	collapsible?: boolean;
	defaultCollapsed?: boolean;
	matchDataEntrySizing?: boolean;
};

const columns = [
	{ id: "moduleRefNo", label: "Module Reference No.", className: "min-w-[12rem]" },
	{ id: "otherRefNo", label: "Other Reference No.", className: "min-w-[10rem]" },
	{ id: "sourceModule", label: "Source Module", className: "min-w-[12rem]" },
	{ id: "referenceDate", label: "Reference Date", className: "min-w-[10rem]" },
	{ id: "view", label: "Action", className: "min-w-[6rem]" },
] as const;

export function ModuleReferenceTable({
	rows,
	number = 3,
	title = "Reference Information",
	collapsible = false,
	defaultCollapsed = false,
	matchDataEntrySizing = false,
}: ModuleReferenceTableProps) {
	return (
		<ModuleSection number={number} title={title} flush collapsible={collapsible} defaultCollapsed={defaultCollapsed}>
			<div>
				<div className="overflow-x-auto">
					<table className={`${matchDataEntrySizing ? "w-full" : "w-max min-w-full"} table-fixed border-separate border-spacing-0 text-left text-sm text-darknavy`}>
						<thead>
								<tr className="bg-skyblue text-sm font-semibold text-white">
								<th className="sticky top-0 z-40 w-[5rem] min-w-[5rem] border border-skyblue/70 bg-skyblue px-2 py-2 text-center shadow-sm">No.</th>
								{columns.map((column) => (
									<th key={column.id} className={`${column.className} sticky top-0 z-40 border border-skyblue/70 bg-skyblue px-3 py-2 shadow-sm`}>
										<div className="relative flex min-h-9 w-full items-center gap-1.5">
											<GripVertical className="h-4 w-4 shrink-0 text-white/80" aria-hidden="true" />
											<span className="min-w-0 flex-1 truncate">{column.label}</span>
											<span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded border border-white/20 bg-white/10 text-white/90">
												<MoreVertical className="h-3.5 w-3.5" aria-hidden="true" />
											</span>
										</div>
									</th>
								))}
							</tr>
						</thead>
						<tbody>
							{rows.length ? rows.map((row, index) => (
								<tr key={`${row.moduleRefNo}-${index}`} className="bg-white">
									<td className="app-theme-field-readonly relative w-[5rem] min-w-[5rem] border px-2 py-1 text-center text-xs font-semibold">
										<MoreVertical className="absolute left-1.5 top-1/2 h-4 w-4 -translate-y-1/2 text-darknavy/30" aria-hidden="true" />
										{index + 1}
									</td>
									<td className="app-theme-field border p-0 align-middle"><div className="flex h-10 items-center px-3">{row.href ? <Link href={row.href} className="text-skyblue underline underline-offset-2 hover:text-darknavy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-skyblue">{row.displayRefNo ?? row.moduleRefNo}</Link> : row.displayRefNo ?? row.moduleRefNo}</div></td>
									<td className="app-theme-field border p-0 align-middle"><div className="flex h-10 items-center px-3">{row.otherRefNo}</div></td>
									<td className="app-theme-field border p-0 align-middle"><div className="flex h-10 items-center px-3">{row.sourceModule}</div></td>
									<td className="app-theme-field border p-0 align-middle"><div className="flex h-10 items-center px-3">{row.referenceDate}</div></td>
									<td className="app-theme-field border p-0 align-middle"><div className="flex h-10 items-center px-3">{row.onView ? <button type="button" onClick={row.onView} className="inline-flex items-center gap-1 font-semibold text-darknavy hover:underline"><Eye className="h-3.5 w-3.5" aria-hidden="true" />View</button> : null}</div></td>
								</tr>
							)) : (
								<tr>
					<td className="app-theme-field-readonly w-[5rem] min-w-[5rem] border px-2 py-3 text-center text-xs font-semibold" />
					<td colSpan={columns.length} className="app-theme-field border px-3 py-3 text-center text-sm text-darknavy/45">No linked references</td>
								</tr>
							)}
						</tbody>
					</table>
				</div>
			</div>
		</ModuleSection>
	);
}
