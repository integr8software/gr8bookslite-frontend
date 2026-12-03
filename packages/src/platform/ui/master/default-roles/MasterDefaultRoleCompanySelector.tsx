"use client";

import { useMemo, useState } from "react";
import { Building2, Check, Search, X } from "lucide-react";
import { MockMasterCompanies } from "@gr8books/frontend/platform/data/master/default-roles/MasterDefaultRoleMockData";
import type { MasterCompanyOption } from "@gr8books/frontend/platform/types/master/default-roles/MasterDefaultRoleTypes";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

type MasterDefaultRoleCompanySelectorProps = {
	/** Real company options; defaults to the mock list used by default-roles. */
	companies?: readonly MasterCompanyOption[];
	disabled?: boolean;
	error?: string;
	onChange: (selectedIds: string[]) => void;
	selectedCompanyIds: string[];
};

export function MasterDefaultRoleCompanySelector({
	companies = MockMasterCompanies,
	disabled = false,
	error,
	onChange,
	selectedCompanyIds,
}: MasterDefaultRoleCompanySelectorProps) {
	const [searchQuery, setSearchQuery] = useState("");

	const filteredCompanies = useMemo(() => {
		const query = searchQuery.trim().toLowerCase();
		if (!query) {
			return companies;
		}
		return companies.filter(
			(company) =>
				company.name.toLowerCase().includes(query) ||
				company.code.toLowerCase().includes(query) ||
				(company.industry && company.industry.toLowerCase().includes(query)),
		);
	}, [companies, searchQuery]);

	const selectedCompanies = useMemo(() => {
		const idSet = new Set(selectedCompanyIds);
		return companies.filter((company) => idSet.has(company.id));
	}, [companies, selectedCompanyIds]);

	function toggleCompany(id: string) {
		if (disabled) return;
		if (selectedCompanyIds.includes(id)) {
			onChange(selectedCompanyIds.filter((item) => item !== id));
		} else {
			onChange([...selectedCompanyIds, id]);
		}
	}

	function removeCompany(id: string) {
		if (disabled) return;
		onChange(selectedCompanyIds.filter((item) => item !== id));
	}

	function selectAllMatching() {
		if (disabled) return;
		const matchingIds = filteredCompanies.map((c) => c.id);
		const merged = Array.from(new Set([...selectedCompanyIds, ...matchingIds]));
		onChange(merged);
	}

	function clearAll() {
		if (disabled) return;
		onChange([]);
	}

	return (
		<div className="grid gap-3 rounded-lg border border-darknavy/10 bg-white p-4 shadow-sm">
			<div className="flex flex-wrap items-center justify-between gap-2">
				<div className="flex items-center gap-2">
					<Building2 className="h-4 w-4 text-darknavy/60" aria-hidden="true" />
					<label
						htmlFor="company-search-input"
						className="text-sm font-semibold text-darknavy"
					>
						Select Companies <span className="text-coralpink">*</span>
					</label>
					<span className="rounded bg-darknavy/8 px-2 py-0.5 text-xs font-semibold text-darknavy/65">
						{selectedCompanyIds.length} selected
					</span>
				</div>

				<div className="flex items-center gap-2">
					<button
						type="button"
						onClick={selectAllMatching}
						disabled={disabled || filteredCompanies.length === 0}
						className="text-xs font-semibold text-skyblue transition hover:underline disabled:pointer-events-none disabled:opacity-50"
					>
						Select All
					</button>
					<span className="text-darknavy/20" aria-hidden="true">
						|
					</span>
					<button
						type="button"
						onClick={clearAll}
						disabled={disabled || selectedCompanyIds.length === 0}
						className="text-xs font-semibold text-darknavy/50 transition hover:text-coralpink disabled:pointer-events-none disabled:opacity-50"
					>
						Clear All
					</button>
				</div>
			</div>

			{/* Search input */}
			<div className="relative">
				<Search
					className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-darknavy/35"
					aria-hidden="true"
				/>
				<input
					id="company-search-input"
					type="text"
					value={searchQuery}
					onChange={(e) => setSearchQuery(e.target.value)}
					disabled={disabled}
					placeholder="Search companies by name, code, or industry..."
					className="h-10 w-full rounded-lg border border-darknavy/10 bg-white pl-9 pr-8 text-sm font-medium text-darknavy placeholder:text-darknavy/35 focus:border-skyblue focus:outline-none focus:ring-4 focus:ring-skyblue/15 disabled:bg-darknavy/[0.03]"
				/>
				{searchQuery ? (
					<button
						type="button"
						onClick={() => setSearchQuery("")}
						className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-darknavy/40 hover:text-darknavy"
						aria-label="Clear search"
					>
						<X className="h-3.5 w-3.5" aria-hidden="true" />
					</button>
				) : null}
			</div>

			{/* Company checkboxes list */}
			<div
				className="max-h-56 overflow-y-auto rounded-md border border-darknavy/10 bg-darknavy/[0.015] p-2"
				role="group"
				aria-label="Company selection list"
			>
				{filteredCompanies.length === 0 ? (
					<div className="p-4 text-center text-xs text-darknavy/50">
						No companies match &quot;{searchQuery}&quot;
					</div>
				) : (
					<div className="grid gap-1">
						{filteredCompanies.map((company) => {
							const isChecked = selectedCompanyIds.includes(company.id);

							return (
								<label
									key={company.id}
									className={joinClasses(
										"flex cursor-pointer items-center justify-between gap-3 rounded-md px-3 py-2 text-sm transition",
										isChecked
											? "bg-skyblue/10 font-semibold text-darknavy"
											: "hover:bg-darknavy/5 text-darknavy/80",
										disabled && "cursor-not-allowed opacity-60",
									)}
								>
									<div className="flex items-center gap-3 min-w-0">
										<span
											className={joinClasses(
												"flex h-4 w-4 shrink-0 items-center justify-center rounded border transition",
												isChecked
													? "border-skyblue bg-skyblue text-white"
													: "border-darknavy/25 bg-white",
											)}
										>
											{isChecked ? (
												<Check className="h-3 w-3 stroke-[3]" />
											) : null}
										</span>
										<div className="min-w-0 truncate">
											<span className="block truncate">{company.name}</span>
											{company.industry ? (
												<span className="block text-[11px] font-normal text-darknavy/50">
													{company.industry} • {company.code}
												</span>
											) : null}
										</div>
									</div>

									<input
										type="checkbox"
										checked={isChecked}
										disabled={disabled}
										onChange={() => toggleCompany(company.id)}
										className="sr-only"
										aria-label={company.name}
									/>
								</label>
							);
						})}
					</div>
				)}
			</div>

			{/* Selected chips section */}
			{selectedCompanies.length > 0 ? (
				<div className="grid gap-1.5 pt-1">
					<p className="text-xs font-semibold text-darknavy/65">
						Selected ({selectedCompanies.length}):
					</p>
					<div className="flex flex-wrap gap-1.5">
						{selectedCompanies.map((company) => (
							<span
								key={company.id}
								className="inline-flex items-center gap-1.5 rounded-full border border-darknavy/12 bg-white px-3 py-1 text-xs font-semibold text-darknavy shadow-xs"
							>
								<span className="max-w-[14rem] truncate">{company.name}</span>
								{!disabled ? (
									<button
										type="button"
										onClick={() => removeCompany(company.id)}
										className="rounded-full p-0.5 text-darknavy/40 transition hover:bg-coralpink/15 hover:text-coralpink"
										aria-label={`Remove ${company.name}`}
									>
										<X className="h-3 w-3" aria-hidden="true" />
									</button>
								) : null}
							</span>
						))}
					</div>
				</div>
			) : null}

			{error ? (
				<p className="text-xs font-semibold text-coralpink" role="alert">
					{error}
				</p>
			) : null}
		</div>
	);
}
