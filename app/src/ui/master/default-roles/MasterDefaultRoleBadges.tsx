import { CheckCircle2, CircleOff, Building2, Sparkles, CheckSquare } from "lucide-react";
import type {
	MasterDefaultRoleApplicability,
	MasterDefaultRoleStatus,
} from "@/app/src/types/master/default-roles/MasterDefaultRoleTypes";
import { joinClasses } from "@/app/src/ui/shared/module/module-table/utils";

export function MasterDefaultRoleStatusBadge({
	status,
}: {
	status: MasterDefaultRoleStatus;
}) {
	const isActive = status === "ACTIVE";

	return (
		<span
			className={joinClasses(
				"inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold",
				isActive
					? "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
					: "bg-coralpink/10 text-coralpink border border-coralpink/20",
			)}
		>
			{isActive ? (
				<CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
			) : (
				<CircleOff className="h-3.5 w-3.5" aria-hidden="true" />
			)}
			{isActive ? "Active" : "Inactive"}
		</span>
	);
}

export function MasterDefaultRoleApplicabilityBadge({
	applicability,
}: {
	applicability: MasterDefaultRoleApplicability;
}) {
	switch (applicability) {
		case "ALL":
			return (
				<span className="inline-flex items-center gap-1.5 rounded-md border border-skyblue/30 bg-skyblue/10 px-2.5 py-1 text-xs font-semibold text-darknavy">
					<Building2 className="h-3 w-3 text-skyblue" aria-hidden="true" />
					All Companies
				</span>
			);
		case "NEW_ONLY":
			return (
				<span className="inline-flex items-center gap-1.5 rounded-md border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-800">
					<Sparkles className="h-3 w-3 text-amber-600" aria-hidden="true" />
					New Companies
				</span>
			);
		case "SELECTED":
			return (
				<span className="inline-flex items-center gap-1.5 rounded-md border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1 text-xs font-semibold text-indigo-900">
					<CheckSquare className="h-3 w-3 text-indigo-600" aria-hidden="true" />
					Selected Companies
				</span>
			);
	}
}

export function MasterDefaultRoleCompaniesDisplay({
	applicability,
	selectedCompanyNames,
}: {
	applicability: MasterDefaultRoleApplicability;
	selectedCompanyNames: string[];
}) {
	if (applicability === "ALL") {
		return <span className="text-xs text-darknavy/50">All Companies</span>;
	}

	if (applicability === "NEW_ONLY") {
		return <span className="text-xs text-darknavy/50">New Onboarding</span>;
	}

	const count = selectedCompanyNames.length;
	if (count === 0) {
		return <span className="text-xs text-coralpink">None Selected</span>;
	}

	if (count === 1) {
		return (
			<span
				className="block max-w-[14rem] truncate text-xs font-medium text-darknavy"
				title={selectedCompanyNames[0]}
			>
				{selectedCompanyNames[0]}
			</span>
		);
	}

	const firstCompany = selectedCompanyNames[0];
	const remaining = count - 1;

	return (
		<span
			className="inline-flex items-center gap-1 text-xs font-medium text-darknavy"
			title={selectedCompanyNames.join(", ")}
		>
			<span className="max-w-[9rem] truncate">{firstCompany}</span>
			<span className="rounded bg-darknavy/8 px-1.5 py-0.5 text-[11px] font-bold text-darknavy/65">
				+{remaining}
			</span>
		</span>
	);
}
