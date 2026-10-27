import type {
	MasterDefaultRoleApplicability,
	MasterDefaultRoleStatus,
} from "@gr8books/frontend/platform/types/master/default-roles/MasterDefaultRoleTypes";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

export function MasterDefaultRoleStatusBadge({
	status,
}: {
	status: MasterDefaultRoleStatus;
}) {
	const isActive = status === "ACTIVE";

	return (
		<span
			className={joinClasses(
				"inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold whitespace-nowrap",
				isActive
					? "border border-emerald-200/60 bg-emerald-50 text-emerald-700"
					: "border border-coralpink/20 bg-coralpink/10 text-coralpink",
			)}
		>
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
				<span className="inline-flex items-center rounded-md border border-skyblue/30 bg-skyblue/10 px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-darknavy">
					All Companies
				</span>
			);
		case "NEW_ONLY":
			return (
				<span className="inline-flex items-center rounded-md border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-amber-800">
					New Companies
				</span>
			);
		case "SELECTED":
			return (
				<span className="inline-flex items-center rounded-md border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-indigo-900">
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
		return (
			<span className="inline-flex items-center rounded-md border border-skyblue/30 bg-skyblue/10 px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-darknavy">
				All Companies
			</span>
		);
	}

	if (applicability === "NEW_ONLY") {
		return (
			<span className="inline-flex items-center rounded-md border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-amber-800">
				New Onboarding
			</span>
		);
	}

	const count = selectedCompanyNames.length;
	if (count === 0) {
		return (
			<span className="inline-flex items-center rounded-md border border-coralpink/30 bg-coralpink/10 px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-coralpink">
				None Selected
			</span>
		);
	}

	if (count === 1) {
		return (
			<span
				className="inline-flex items-center rounded-md border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-indigo-900 max-w-[14rem] truncate"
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
			className="inline-flex items-center gap-1.5 rounded-md border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-indigo-900"
			title={selectedCompanyNames.join(", ")}
		>
			<span className="max-w-[9.5rem] truncate">{firstCompany}</span>
			<span className="rounded bg-indigo-500/20 px-1.5 py-0.5 text-[11px] font-bold text-indigo-950">
				+{remaining}
			</span>
		</span>
	);
}


