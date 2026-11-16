"use client";

import {
	Building2,
	CalendarClock,
	GitBranch,
	ReceiptText,
	Users,
} from "lucide-react";
import Link from "next/link";
import {
	WorkspaceBillingSubscriptionHref,
	WorkspaceBillingSubscriptionPaginationStorageKey,
} from "@gr8books/frontend/platform/constants/workspace/billing-and-subscription/WorkspaceBillingSubscriptionConstants";
import type { BillingMode } from "@gr8books/frontend/platform/types/billing/BillingTypes";
import {
	formatWorkspaceBillingCurrency,
	formatWorkspaceBillingDate,
} from "@gr8books/frontend/platform/data/workspace/billing-and-subscription/WorkspaceBillingSubscriptionData";
import { useWorkspaceBillingSubscriptionPage } from "@gr8books/frontend/platform/hooks/workspace/billing-and-subscription/useWorkspaceBillingSubscriptionPage";
import type {
	WorkspaceBillingAddOnQuote,
	WorkspaceBillingCompanyAccount,
	WorkspaceBillingPaymentMethodRecord,
} from "@gr8books/frontend/platform/types/workspace/billing-and-subscription/WorkspaceBillingSubscriptionTypes";
import { ModuleHeader } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleInfoTooltip as InfoTooltip } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleInfoTooltip";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import {
	ModuleTableFilterSelect,
	ModuleTableResetButton,
	ModuleTableSearch,
	ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { WorkspaceBillingSubscriptionRecordActions } from "@gr8books/frontend/platform/ui/workspace/billing-and-subscription/WorkspaceBillingSubscriptionRecordActions";
import {
	getCompanyStatusClassName,
	getRenewalStateClassName,
	getTrialStateClassName,
} from "@gr8books/frontend/platform/ui/workspace/billing-and-subscription/WorkspaceBillingSubscriptionParts";
import { WorkspaceBillingSpotlightTutorial } from "@gr8books/frontend/platform/ui/workspace/billing-and-subscription/WorkspaceBillingSpotlightTutorial";

const AutoBillingMode = "AUTO";

export function WorkspaceBillingSubscriptionPage() {
	const page = useWorkspaceBillingSubscriptionPage();

	return (
		<section className="grid min-w-0 gap-5">
			<WorkspaceBillingSpotlightTutorial />
			<ModuleHeader
				data-spotlight-id="workspace-billing-header"
				variant="card"
				titleAs="h1"
				eyebrow="Workspace billing"
				title="Billing & Subscription"
				description="Workspace subscription billing, company pricing, renewal checks, and cards."
			/>
			<div data-spotlight-id="workspace-billing-metrics" className="min-w-0">
				<ModuleStatisticCards
					items={[
						{
							icon: Building2,
							label: "Companies",
							helper: page.summary.planSummaryLabel,
							tone: "blue",
							value: page.summary.companyCount,
						},
						{
							icon: CalendarClock,
							label: "Upcoming Billing",
							helper: "Due soon or overdue",
							tone: "amber",
							value: formatWorkspaceBillingCurrency(page.summary.dueTotal),
						},
						{
							icon: GitBranch,
							label: "Outstanding",
							helper: "Open balances",
							tone: "violet",
							value: formatWorkspaceBillingCurrency(page.summary.outstandingTotal),
						},
						{
							icon: ReceiptText,
							label: "Needs Attention",
							helper: `${page.summary.pastDueCompanies} past due`,
							tone: "cyan",
							value: page.summary.renewalAlerts,
						},
					]}
				/>
			</div>

			<div
				data-spotlight-id="workspace-billing-table"
				className="min-w-0 overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm shadow-darknavy/5"
			>
				<ModuleTable<WorkspaceBillingCompanyAccount>
					variant="embedded"
					isLoading={page.isLoading}
					emptyIcon={<Building2 className="h-5 w-5" aria-hidden="true" />}
					emptyTitle="No companies found"
					emptyDescription="No companies match the current billing filters."
					minWidthClassName="min-w-[70rem]"
					paginationLabel="companies"
					paginationStorageKey={WorkspaceBillingSubscriptionPaginationStorageKey}
					table={page.table}
					toolbar={
						<ModuleTableToolbar
							data-spotlight-id="workspace-billing-filters"
							className="lg:grid-cols-[minmax(20rem,2.5fr)_minmax(13rem,1fr)_minmax(10rem,0.8fr)]"
						>
							<ModuleTableSearch
								label="Search companies"
								value={page.query}
								onChange={page.setQuery}
								placeholder="Search company, renewal, or plan"
							/>
							<ModuleTableFilterSelect
								label="Renewal"
								value={page.renewalFilter}
								options={page.renewalFilterOptions.map((option) => ({
									label: option,
									value: option,
								}))}
								onChange={(value) =>
									page.setRenewalFilter(value as typeof page.renewalFilter)
								}
							/>
							<ModuleTableResetButton onClick={page.resetFilters}>
								Reset
							</ModuleTableResetButton>
						</ModuleTableToolbar>
					}
					renderRow={(row) => {
						const account = row.original;
						return (
							<CompanyBillingRows
								key={row.id}
								account={account}
								paymentMethods={page.paymentMethods}
								selectedBillingMode={page.getSelectedBillingMode(account.id)}
								selectedPaymentMethodId={page.getSelectedPaymentMethodId(account.id)}
								onCancelSubscription={() => page.cancelSubscription(account.id)}
								onPay={() => page.payCompany(account.id)}
							/>
						);
					}}
				/>
			</div>
		</section>
	);
}

type CompanyBillingRowsProps = {
	account: WorkspaceBillingCompanyAccount;
	paymentMethods: WorkspaceBillingPaymentMethodRecord[];
	selectedBillingMode: BillingMode;
	selectedPaymentMethodId: string;
	onCancelSubscription: () => void;
	onPay: () => void;
};

function CompanyBillingRows({
	account,
	paymentMethods,
	selectedBillingMode,
	selectedPaymentMethodId,
	onCancelSubscription,
	onPay,
}: CompanyBillingRowsProps) {
	const selectedPaymentMethod =
		paymentMethods.find((method) => method.id === selectedPaymentMethodId) ?? account.paymentMethod ?? undefined;

	return (
		<tr className="module-table-row align-top">
			<td className="px-4 py-4">
				<div className="flex min-w-0 gap-2">
					<div className="min-w-0">
						<p className="truncate font-semibold text-darknavy">{account.name}</p>
						<p className="mt-1 truncate text-xs font-semibold uppercase tracking-wide text-darknavy/38">{account.planName}</p>
						<div className="mt-2 flex flex-wrap gap-1.5">
							<span className={joinClasses("rounded-md px-2 py-0.5 text-xs font-semibold", getCompanyStatusClassName(account.status))}>
								{account.status}
							</span>
							<span className="rounded-md bg-offwhite px-2 py-0.5 text-xs font-semibold text-darknavy/65">{account.billingCycle}</span>
						</div>
					</div>
				</div>
			</td>
			<td className="px-4 py-4">
				<p className="font-semibold text-darknavy">{formatWorkspaceBillingCurrency(account.totalDue)}</p>
				<p className="mt-1 inline-flex items-center gap-1 text-xs text-darknavy/55">
					<span>Base {formatWorkspaceBillingCurrency(account.baseAmount)}</span>
					<InfoTooltip label={`${account.planName} base price breakdown`} title={account.planPrice.tooltip} />
				</p>
			</td>
			<td className="px-4 py-4">
				<AddOnMiniSummary addOns={account.addOns} />
			</td>
			<td className="px-4 py-4">
				<RenewalBadge account={account} />
			</td>
			<td className="px-4 py-4">
				<div className="grid gap-2">
					<span className="inline-flex w-fit rounded-full bg-skyblue/10 px-2.5 py-1 text-xs font-semibold text-darknavy">
						{selectedBillingMode === AutoBillingMode ? "Auto renewal" : "Manual payment"}
					</span>
					{selectedBillingMode === AutoBillingMode ? (
						<p className="text-xs font-medium text-darknavy/60">
							{selectedPaymentMethod ? `${selectedPaymentMethod.brand} ending ${selectedPaymentMethod.last4}` : "No saved payment method"}
						</p>
					) : (
						<p className="text-xs font-medium text-darknavy/60">
							{account.lastPaymentMethodDisplay ?? "Hosted checkout"}
						</p>
					)}
				</div>
			</td>
			<td className="px-4 py-4">
				<div className="flex justify-end gap-2">
					<Link
						href={`${WorkspaceBillingSubscriptionHref}/${account.id}`}
						className="inline-flex h-9 items-center rounded-md border border-darknavy/10 px-3 text-xs font-semibold text-darknavy transition hover:border-skyblue hover:bg-skyblue/10"
					>
						View
					</Link>
					<WorkspaceBillingSubscriptionRecordActions account={account} onCancelSubscription={onCancelSubscription} onPay={onPay} />
				</div>
			</td>
		</tr>
	);
}

function AddOnMiniSummary({ addOns }: { addOns: WorkspaceBillingAddOnQuote[] }) {
	return (
		<div className="grid gap-1.5">
			{addOns.map((addOn) => (
				<div key={addOn.key} className="flex items-center gap-2 text-xs">
					{addOn.key === "branch" ? (
						<GitBranch className="h-3.5 w-3.5 text-darknavy/45" />
					) : (
						<Users className="h-3.5 w-3.5 text-darknavy/45" />
					)}
					<span className="font-semibold text-darknavy">{addOn.actualCount}</span>
					<span className="text-darknavy/55">{addOn.label}</span>
					<span className="ml-auto font-semibold text-darknavy/70">{formatWorkspaceBillingCurrency(addOn.billingAmount)}</span>
				</div>
			))}
		</div>
	);
}

function RenewalBadge({ account }: { account: WorkspaceBillingCompanyAccount }) {
	if (account.status === "Trialing" && account.trialStatusLabel) {
		return (
			<div className="grid gap-1">
				<span
					className={joinClasses(
						"inline-flex w-fit rounded-md px-2.5 py-1 text-xs font-semibold ring-1",
						getTrialStateClassName(account.trialDaysRemaining),
					)}
				>
					{account.trialStatusLabel}
				</span>
				<span className="text-xs font-medium text-darknavy/55">
					Ends {formatWorkspaceBillingDate(account.trialEndsAt ?? account.renewalDate)}
				</span>
			</div>
		);
	}

	return (
		<div className="grid gap-1">
			<span
				className={joinClasses(
					"inline-flex w-fit rounded-md px-2.5 py-1 text-xs font-semibold ring-1",
					getRenewalStateClassName(account.renewalState),
				)}
			>
				{account.renewalStatusLabel}
			</span>
			<span className="text-xs font-medium text-darknavy/55">{formatWorkspaceBillingDate(account.renewalDate)}</span>
		</div>
	);
}

export {
	WorkspaceBillingSubscriptionCompanyPage,
	ExpandedCompanyBilling,
	CompanyOverviewTab,
	OverviewUsageMetric,
	CompanyInvoicesTab,
	CompanyPaymentsTab,
	CompanySubscriptionTab,
	TransactionFilters,
	InvoiceDetailDrawer,
} from "./WorkspaceBillingSubscriptionCompanyPage";
