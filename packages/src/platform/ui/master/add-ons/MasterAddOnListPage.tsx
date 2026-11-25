"use client";

import Link from "next/link";
import {
	Check,
	GitBranch,
	Layers3,
	Plus,
	Puzzle,
	ToggleLeft,
	Users,
} from "lucide-react";
import { MasterAddOnAddHref, getMasterAddOnEditHref } from "@gr8books/frontend/platform/constants/master/add-ons/MasterAddOnConstants";
import { useMasterAddOnListPage } from "@gr8books/frontend/platform/hooks/master/add-ons/useMasterAddOnListPage";
import {
	ModuleHeader,
	moduleHeaderActionClassNames,
} from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { AppSkeleton } from "@gr8books/frontend/shared/ui/feedback/AppSkeleton";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { MasterAddOnTable } from "@gr8books/frontend/platform/ui/master/add-ons/MasterAddOnTable";
import { MasterAddOnStatusBadge } from "@gr8books/frontend/platform/ui/master/add-ons/MasterAddOnBadges";
import type { MasterAddOnRecord } from "@gr8books/frontend/platform/types/master/add-ons/MasterAddOnTypes";

export function MasterAddOnListPage() {
	const page = useMasterAddOnListPage();

	return (
		<section className="grid gap-3">
			<ModuleHeader
				variant="card"
				titleAs="h1"
				eyebrow="Subscription & Billing"
				title="Add-Ons"
				description="Set the prorated price of extra branches, satellites and users, and manage module add-ons charged on top of each company's plan."
				actions={
					<Link
						href={MasterAddOnAddHref}
						className={moduleHeaderActionClassNames.primary}
					>
						<Plus className="h-4 w-4" aria-hidden="true" />
						Add Add-On
					</Link>
				}
			/>
			<MasterAddOnSummaryCards
				isLoading={page.isLoading}
				summary={page.summary}
			/>
			<MasterAddOnTable {...page} />
			<MasterUsageAddOnPricing
				isLoading={page.isLoading}
				onToggleStatus={page.toggleRecordStatus}
				records={page.usageAddOns}
			/>
		</section>
	);
}

function MasterAddOnSummaryCards({
	isLoading,
	summary,
}: {
	isLoading: boolean;
	summary: {
		activeAddOns: number;
		inactiveAddOns: number;
		linkedModules: number;
		totalAddOns: number;
	};
}) {
	const metrics = [
		{
			icon: Puzzle,
			label: "Total Add-Ons",
			tone: "bg-skyblue/12 text-darknavy",
			value: summary.totalAddOns,
		},
		{
			icon: Check,
			label: "Active",
			tone: "bg-citron/35 text-darknavy",
			value: summary.activeAddOns,
		},
		{
			icon: ToggleLeft,
			label: "Inactive",
			tone: "bg-coralpink/12 text-coralpink",
			value: summary.inactiveAddOns,
		},
		{
			icon: Layers3,
			label: "Linked Modules",
			tone: "bg-skyblue/12 text-darknavy",
			value: summary.linkedModules,
		},
	];

	return (
		<div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
			{metrics.map((metric) => {
				const Icon = metric.icon;
				const value = isLoading ? (
					<AppSkeleton className="h-7 w-14 rounded-md" />
				) : (
					metric.value
				);

				return (
					<article
						key={metric.label}
						className="rounded-lg border border-darknavy/10 bg-white p-4 shadow-sm"
					>
						<div className="flex items-center justify-between gap-3">
							<p className="text-sm font-medium text-darknavy/58">
								{metric.label}
							</p>
							<span
								className={joinClasses(
									"flex h-9 w-9 items-center justify-center rounded-lg",
									metric.tone,
								)}
							>
								<Icon
									className="h-4 w-4"
									aria-hidden="true"
								/>
							</span>
						</div>
						<div className="mt-3 text-2xl font-semibold text-darknavy">
							{value}
						</div>
					</article>
				);
			})}
		</div>
	);
}

function MasterUsageAddOnPricing({
	isLoading,
	onToggleStatus,
	records,
}: {
	isLoading: boolean;
	onToggleStatus: (recordId: string) => void;
	records: MasterAddOnRecord[];
}) {
	return (
		<section className="rounded-lg border border-darknavy/10 bg-white p-5 shadow-sm">
			<h2 className="text-base font-semibold text-darknavy">Branch / Satellite &amp; User Add-Ons</h2>
			<p className="mt-1 text-sm text-darknavy/58">
				Price of one extra unit. Adding one is charged prorated to the company&apos;s next monthly or yearly billing
				date, and every renewal includes these extras on top of the plan. While inactive, companies cannot
				add new units; existing ones keep working and renew at the plan&apos;s unit price.
			</p>
			<div className="mt-4 grid gap-3 md:grid-cols-2">
				{isLoading
					? [0, 1].map((index) => <AppSkeleton key={index} className="h-32 rounded-lg" />)
					: records.map((record) => {
							const Icon = record.usageMetric === "USER" ? Users : GitBranch;

							return (
								<article key={record.id} className="grid gap-3 rounded-lg border border-darknavy/10 bg-offwhite/45 p-4">
									<div className="flex items-start justify-between gap-3">
										<div className="flex items-center gap-2">
											<Icon className="h-4 w-4 text-darknavy/55" aria-hidden="true" />
											<h3 className="text-sm font-semibold text-darknavy">{record.name}</h3>
										</div>
										<MasterAddOnStatusBadge status={record.status} />
									</div>
									<div className="text-sm font-semibold text-darknavy">
										PHP {record.pricing.monthlyPrice.toFixed(2)} / month
										<p className="text-xs font-semibold uppercase tracking-wide text-darknavy/38">
											PHP {record.pricing.yearlyPrice.toFixed(2)} / year
										</p>
									</div>
									<div className="flex gap-2">
										<Link href={getMasterAddOnEditHref(record.id)} className={moduleHeaderActionClassNames.secondary}>
											Edit price
										</Link>
										<button
											type="button"
											onClick={() => onToggleStatus(record.id)}
											className={moduleHeaderActionClassNames.secondary}
										>
											{record.status === "Active" ? "Deactivate" : "Activate"}
										</button>
									</div>
								</article>
							);
						})}
			</div>
		</section>
	);
}
