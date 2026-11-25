"use client";

import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";
import {
	MasterAddOnsHref,
	MasterAddOnStatusOptions,
} from "@gr8books/frontend/platform/constants/master/add-ons/MasterAddOnConstants";
import { useMasterAddOnFormPage } from "@gr8books/frontend/platform/hooks/master/add-ons/useMasterAddOnFormPage";
import type { MasterAddOnStatus } from "@gr8books/frontend/platform/types/master/add-ons/MasterAddOnTypes";
import {
	ModuleHeader,
	moduleHeaderActionClassNames,
} from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleNotFound } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleNotFound";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

const ControlClassName =
	"h-11 w-full rounded-lg border border-darknavy/10 bg-white px-3 text-sm font-semibold text-darknavy shadow-sm transition placeholder:text-darknavy/35 focus:border-skyblue focus:outline-none focus:ring-4 focus:ring-skyblue/15";
const FieldLabelClassName =
	"grid gap-1.5 text-sm font-semibold text-darknavy/58";

type MasterAddOnFormPageProps = {
	mode: "add" | "edit";
	recordId?: string;
};

export function MasterAddOnFormPage({
	mode,
	recordId,
}: MasterAddOnFormPageProps) {
	const page = useMasterAddOnFormPage({ mode, recordId });

	if (page.isMissingRecord) {
		return (
			<ModuleNotFound
				title="Add-on not found"
				description="The selected add-on record is not available in the master add-on list."
				actionHref={MasterAddOnsHref}
				actionLabel="Back to add-ons"
			/>
		);
	}

	return (
		<section className="grid gap-5">
			<ModuleHeader
				variant="card"
				titleAs="h1"
				eyebrow="Subscription & Billing"
				title={page.isUsageAddOn ? `Edit ${page.record?.name ?? "Usage Add-On"} Price` : mode === "edit" ? "Edit Add-On" : "Add Add-On"}
				description="Set the add-on identity, pricing terms, and module feature entitlements."
				actions={
					<>
						<Link
							href={MasterAddOnsHref}
							className={moduleHeaderActionClassNames.secondary}
						>
							<ArrowLeft
								className="h-4 w-4"
								aria-hidden="true"
							/>
							Back
						</Link>
						<button
							type="button"
							disabled={page.isSaving}
							onClick={page.saveRecord}
							className={moduleHeaderActionClassNames.primary}
						>
							<Save className="h-4 w-4" aria-hidden="true" />
							{page.isSaving ? "Saving…" : "Save"}
						</button>
					</>
				}
			/>

			{/* Identity & Metadata */}
			<div className="rounded-lg border border-darknavy/10 bg-white p-5 shadow-sm">
				<h2 className="text-base font-semibold text-darknavy">
					Identity & Metadata
				</h2>
				<div className="mt-5 grid gap-5 sm:grid-cols-2">
					<label className={FieldLabelClassName}>
						<span>Name</span>
						<input
							type="text"
							value={page.values.name}
							onChange={(e) =>
								page.updateValues({ name: e.target.value })
							}
							className={ControlClassName}
							placeholder="e.g. Advanced Reporting"
						/>
						{page.errors.name ? (
							<p className="text-xs font-medium text-coralpink">
								{page.errors.name}
							</p>
						) : null}
					</label>
					<label className={FieldLabelClassName}>
						<span>Status</span>
						<select
							value={page.values.status}
							onChange={(e) =>
								page.updateValues({
									status: e.target
										.value as MasterAddOnStatus,
								})
							}
							className={ControlClassName}
						>
							{MasterAddOnStatusOptions.map((opt) => (
								<option key={opt} value={opt}>
									{opt}
								</option>
							))}
						</select>
					</label>
					<label
						className={joinClasses(
							FieldLabelClassName,
							"sm:col-span-2",
						)}
					>
						<span>Description</span>
						<textarea
							value={page.values.description}
							onChange={(e) =>
								page.updateValues({
									description: e.target.value,
								})
							}
							className={joinClasses(
								ControlClassName,
								"h-auto py-3",
							)}
							rows={3}
							placeholder="Describe this add-on..."
						/>
					</label>
				</div>

			</div>

			{/* Pricing */}
			<div className="rounded-lg border border-darknavy/10 bg-white p-5 shadow-sm">
				<h2 className="text-base font-semibold text-darknavy">
					Pricing
				</h2>
				<div className="mt-5 grid gap-5 sm:grid-cols-2">
					<label className={FieldLabelClassName}>
						<span>{page.isUsageAddOn ? "Monthly Price per Unit (PHP)" : "Monthly Base Price (PHP)"}</span>
						<input
							type="number"
							min="0"
							step="0.01"
							value={page.values.monthlyPrice}
							onChange={(e) =>
								page.updateValues({
									monthlyPrice:
										parseFloat(e.target.value) || 0,
								})
							}
							className={ControlClassName}
						/>
						{page.errors.monthlyPrice ? (
							<p className="text-xs font-medium text-coralpink">
								{page.errors.monthlyPrice}
							</p>
						) : null}
					</label>
					<label className={FieldLabelClassName}>
						<span>{page.isUsageAddOn ? "Yearly Price per Unit (PHP)" : "Yearly Base Price (PHP)"}</span>
						<input
							type="number"
							min="0"
							step="0.01"
							value={page.values.yearlyPrice}
							onChange={(e) =>
								page.updateValues({
									yearlyPrice:
										parseFloat(e.target.value) || 0,
								})
							}
							className={ControlClassName}
						/>
						{page.errors.yearlyPrice ? (
							<p className="text-xs font-medium text-coralpink">
								{page.errors.yearlyPrice}
							</p>
						) : null}
					</label>
				</div>
			</div>

			{page.isUsageAddOn ? (
				<div className="rounded-lg border border-skyblue/30 bg-skyblue/5 p-5 text-sm leading-6 text-darknavy/70">
					<h2 className="text-base font-semibold text-darknavy">How this price is charged</h2>
					<p className="mt-1">
						This is the price of one extra unit. When a company adds one, it pays the unit price for its
						billing cycle (monthly or yearly), prorated from the payment date to its next billing date. On
						every renewal, each unit above the plan&apos;s included count is billed at this price on top of
						the plan. Included counts and reduction tiers stay on the plan.
					</p>
					<p className="mt-2">
						While this add-on is <span className="font-semibold">Inactive</span>, the plan&apos;s own unit price
						is used{page.record?.usageMetric === "SATELLITE" ? " and satellites are billed as branches" : ""}.
					</p>
				</div>
			) : (
				<>
			{/* Module Selection */}
			<div className="rounded-lg border border-darknavy/10 bg-white p-5 shadow-sm">
				<h2 className="text-base font-semibold text-darknavy">
					Module Selection
				</h2>
				{page.errors.moduleCodes ? (
					<p className="mt-2 text-sm font-medium text-coralpink">
						{page.errors.moduleCodes}
					</p>
				) : null}
				<div className="mt-5 grid gap-6">
					{page.moduleGroups.map(({ system, modules }) => (
						<div key={system}>
							<h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-darknavy/48">
								{system}
							</h3>
							<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
								{modules.map((module) => {
									const isChecked = page.values.moduleCodes.includes(module.code);

									return (
										<label
											key={module.code}
											className={joinClasses(
												"flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition",
												isChecked
													? "border-skyblue bg-skyblue/5"
													: "border-darknavy/10 hover:border-darknavy/20",
											)}
										>
											<input
												type="checkbox"
												className="mt-0.5 h-4 w-4 shrink-0 rounded border-darknavy/20 text-skyblue focus:ring-skyblue"
												checked={isChecked}
												onChange={(e) => page.toggleModule(module.code, e.target.checked)}
											/>
											<div className="grid gap-0.5">
												<span className="text-sm font-semibold text-darknavy">{module.name}</span>
												<span className="text-xs text-darknavy/48">{module.code}</span>
											</div>
										</label>
									);
								})}
							</div>
						</div>
					))}
				</div>
			</div>

				</>
			)}
		</section>
	);
}
