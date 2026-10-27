"use client";

import {
	useMemo,
	useState,
	type ChangeEvent,
	type ComponentPropsWithoutRef,
	type FormEvent,
	type InputHTMLAttributes,
	type ReactNode,
} from "react";
import Link from "next/link";
import {
	ArrowRight,
	Building2,
	CalendarDays,
	Check,
	CheckCircle2,
	CircleOff,
	CreditCard,
	Database,
	Download,
	Edit3,
	ExternalLink,
	FileText,
	Folder,
	GitBranch,
	Info,
	Mail,
	MapPin,
	MoreVertical,
	Plus,
	Save,
	Search,
	Send,
	Tag,
	Trash2,
	ToggleLeft,
	ToggleRight,
	Upload,
	Users,
	X,
	type LucideIcon,
} from "lucide-react";
import {
	MasterSubscriberManagementBranchStatusOptions,
	MasterSubscriberManagementActiveBranchStatus,
	MasterSubscriberManagementBranchTypeOptions,
	MasterSubscriberManagementCompanySections,
	MasterSubscriberManagementSubscriptionPlanOptions,
	MasterSubscriberManagementUserStatusOptions,
	type MasterSubscriberManagementSubscriptionBillingCycle,
	type MasterSubscriberManagementSubscriptionPlanOption,
	getMasterSubscriberManagementBranchAddHref,
	getMasterSubscriberManagementBranchEditHref,
	getMasterSubscriberManagementCompanyInformationEditHref,
	getMasterSubscriberManagementSectionHref,
	getMasterSubscriberManagementUserAddHref,
	getMasterSubscriberManagementUserEditHref,
	getMasterSubscriberManagementUserViewHref,
} from "@gr8books/frontend/platform/constants/master/subscriber-management/MasterSubscriberManagementConstants";
import type {
	MasterSubscriberManagementBranchFormErrors,
	MasterSubscriberManagementBranchFormValues,
	MasterSubscriberManagementBranchRecord,
	MasterSubscriberManagementBranchStatus,
	MasterSubscriberManagementBranchType,
	MasterSubscriberManagementCompanyRecord,
	MasterSubscriberManagementCompanySection,
	MasterSubscriberManagementCompanyStatus,
	MasterSubscriberManagementInvoiceRecord,
	MasterSubscriberManagementTaxpayerType,
	MasterSubscriberManagementUserRecord,
	MasterSubscriberManagementUserStatus,
} from "@gr8books/frontend/platform/types/master/subscriber-management/MasterSubscriberManagementTypes";
import {
	MasterBranchStatusBadge,
	MasterBranchTypeBadge,
	MasterCompanyStatusBadge,
	MasterSubscriberIcon,
	MasterSubscriberInitialsAvatar,
	MasterUserStatusBadge,
} from "@gr8books/frontend/platform/ui/master/subscriber-management/MasterSubscriberManagementBadges";
import { ModuleTooltip } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleTooltip";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

import type { MasterSubscriberSubscriptionPlanState } from "./MasterSubscriberManagementCompanyPage";
import { ChangeSubscriptionPlanDrawer } from "./MasterSubscriberManagementCompanyEditParts";
import { RecentActivityPanel, PlanFeaturesPanel, PlanHistoryPanel } from "./MasterSubscriberManagementBillingParts";
import { Panel, CompactMetric, DetailRow, IconDetail, UsageCount, UsageMeter, SmallButton, PaidBadge } from "./MasterSubscriberManagementUiParts";
import { getCompanyTaxpayerType, formatCompanyTaxpayerType, formatCompanyIndustry, formatCompanyAddress, formatCompanyReportDate, getUsagePercent, createSubscriptionPlanDisplay, createSubscriptionPlanDisplayFromOption, getSelectableSubscriptionPlanId, getSubscriptionPlanOptionById, formatStorageGb } from "./MasterSubscriberManagementDataParts";

export function CompanySectionTabs({
	activeSection,
	company,
	recordId,
}: {
	activeSection: MasterSubscriberManagementCompanySection;
	company: MasterSubscriberManagementCompanyRecord;
	recordId: string;
}) {
	return (
		<nav
			aria-label="Company sections"
			className="grid grid-cols-6 border-b border-darknavy/10 px-1 sm:px-2 2xl:flex 2xl:items-stretch 2xl:justify-between 2xl:px-4"
		>
			{MasterSubscriberManagementCompanySections.map((section) => {
				const Icon = section.icon;
				const isActive = section.key === activeSection;
				const label =
					section.key === "branches"
						? `Branches (${company.branchCount})`
						: section.key === "users"
							? `Users (${company.userCount})`
							: section.label;

				return (
					<ModuleTooltip
						key={section.key}
						className="min-w-0 justify-center 2xl:w-auto"
						contentClassName="2xl:hidden"
						title={label}
					>
						<Link
							scroll={false}
							href={getMasterSubscriberManagementSectionHref(
								recordId,
								section.key,
								company.id,
							)}
							aria-current={isActive ? "page" : undefined}
							aria-label={label}
							className={joinClasses(
								"relative inline-flex h-14 w-full min-w-0 items-center justify-center gap-2 px-1 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--skyblue-rgb)/0.2)] 2xl:w-auto 2xl:px-2",
								isActive
									? "text-[var(--skyblue)]"
									: "text-darknavy/70 hover:text-darknavy",
							)}
						>
							<Icon className="h-5 w-5 shrink-0 2xl:h-4 2xl:w-4" aria-hidden="true" />
							<span className="hidden whitespace-nowrap 2xl:inline">{label}</span>
							{isActive ? (
								<span className="absolute inset-x-1 bottom-0 h-0.5 rounded-full bg-[var(--skyblue)] 2xl:inset-x-0" />
							) : null}
						</Link>
					</ModuleTooltip>
				);
			})}
		</nav>
	);
}

export function CompanyInformationSection({
	company,
}: {
	company: MasterSubscriberManagementCompanyRecord;
}) {
	const satelliteBranchCount = Math.max(company.branchCount - 1, 0);
	const taxpayerType = getCompanyTaxpayerType(company);
	const isIndividual = taxpayerType === "individual";

	return (
		<div className="grid gap-4">
			<div className="grid gap-4 xl:grid-cols-3">
				<CompactMetric
					icon={MapPin}
					label="Total Branches"
					value={String(company.branchCount)}
					tone="emerald"
				/>
				<CompactMetric
					icon={GitBranch}
					label="Satellite Branches"
					value={String(satelliteBranchCount)}
					tone="blue"
				/>
				<CompactMetric
					icon={Users}
					label="Total Users"
					value={String(company.userCount)}
					tone="purple"
				/>
			</div>
			<Panel title="Company Information">
				<div className="grid gap-3">
					<DetailRow
						label="Taxpayer Type"
						value={formatCompanyTaxpayerType(taxpayerType)}
					/>
					{isIndividual ? (
						<>
							<DetailRow label="Last Name" value={company.lastName || "-"} />
							<DetailRow label="First Name" value={company.firstName || "-"} />
							<DetailRow
								label="Middle Name"
								value={company.middleName || "-"}
							/>
						</>
					) : (
						<DetailRow label="Company Name" value={company.name} />
					)}
					{isIndividual ? null : (
						<DetailRow
							label="Industry"
							value={formatCompanyIndustry(company)}
						/>
					)}
					<DetailRow label="Contact Email" value={company.contactEmail} />
					<DetailRow label="Contact No." value={company.contactNumber} />
					<DetailRow label="TIN" value={company.tin} />
					<DetailRow label="Address" value={formatCompanyAddress(company)} />
					<DetailRow label="Website" value={company.website} link />
					<DetailRow label="Date Added" value={company.dateAdded} />
					<DetailRow
						label="Status"
						value={<MasterCompanyStatusBadge status={company.status} />}
					/>
				</div>
			</Panel>
			<Panel title="Reporting Period" icon={CalendarDays}>
				<div className="grid gap-4 md:grid-cols-2">
					<DetailRow
						label="Report Start Date"
						value={formatCompanyReportDate(company.reportStartDate)}
					/>
					<DetailRow
						label="Report End Date"
						value={formatCompanyReportDate(company.reportEndDate)}
					/>
				</div>
			</Panel>
			<Panel title="Current Plan" icon={CreditCard}>
				<div className="grid gap-4 md:grid-cols-2">
					<DetailRow label="Plan Name" value={company.planName} />
					<DetailRow label="Billing Cycle" value={company.billingCycle} />
					<DetailRow label="Status" value={<MasterCompanyStatusBadge status="Active" />} />
					<DetailRow label="Payment Status" value={<PaidBadge />} />
					<DetailRow label="Plan Start Date" value={company.planStartDate} />
					<DetailRow
						label="Next Renewal Date"
						value={`${company.nextRenewalDate} (${company.nextRenewalHelper})`}
					/>
					<DetailRow label="Amount" value={company.amount} />
				</div>
			</Panel>
			<RecentActivityPanel />
		</div>
	);
}

export function SubscriptionPlanSection({
	company,
}: {
	company: MasterSubscriberManagementCompanyRecord;
}) {
	const fallbackPlan = createSubscriptionPlanDisplay(company);
	const [planState, setPlanState] =
		useState<MasterSubscriberSubscriptionPlanState>(() => ({
			companyId: company.id,
			currentPlan: fallbackPlan,
			isChangePlanDrawerOpen: false,
			pendingBillingCycle: fallbackPlan.billingCycle,
			pendingPlanId: getSelectableSubscriptionPlanId(fallbackPlan.id),
		}));
	const isPlanStateCurrent = planState.companyId === company.id;
	const currentPlan = isPlanStateCurrent
		? planState.currentPlan
		: fallbackPlan;
	const pendingPlanId = isPlanStateCurrent
		? planState.pendingPlanId
		: getSelectableSubscriptionPlanId(fallbackPlan.id);
	const pendingBillingCycle = isPlanStateCurrent
		? planState.pendingBillingCycle
		: fallbackPlan.billingCycle;
	const isChangePlanDrawerOpen =
		isPlanStateCurrent && planState.isChangePlanDrawerOpen;
	const storageUsagePercent = getUsagePercent(
		company.storageUsedGb,
		company.storageTotalGb,
	);
	const pendingPlanOption =
		getSubscriptionPlanOptionById(pendingPlanId) ??
		MasterSubscriberManagementSubscriptionPlanOptions[0];
	const pendingPlan = createSubscriptionPlanDisplayFromOption(
		pendingPlanOption,
		pendingBillingCycle,
	);

	function openChangePlanDrawer() {
		setPlanState({
			companyId: company.id,
			currentPlan,
			isChangePlanDrawerOpen: true,
			pendingBillingCycle: currentPlan.billingCycle,
			pendingPlanId: getSelectableSubscriptionPlanId(currentPlan.id),
		});
	}

	function applyPendingPlan() {
		setPlanState({
			companyId: company.id,
			currentPlan: pendingPlan,
			isChangePlanDrawerOpen: false,
			pendingBillingCycle,
			pendingPlanId: pendingPlan.id,
		});
	}

	function closeChangePlanDrawer() {
		setPlanState((current) =>
			current.companyId === company.id
				? {
					...current,
					isChangePlanDrawerOpen: false,
				}
				: current,
		);
	}

	function selectPendingPlan(planId: string) {
		setPlanState((current) =>
			current.companyId === company.id
				? {
					...current,
					pendingPlanId: planId,
				}
				: {
					companyId: company.id,
					currentPlan,
					isChangePlanDrawerOpen: true,
					pendingBillingCycle,
					pendingPlanId: planId,
				},
		);
	}

	function selectPendingBillingCycle(
		billingCycle: MasterSubscriberManagementSubscriptionBillingCycle,
	) {
		setPlanState((current) =>
			current.companyId === company.id
				? {
					...current,
					pendingBillingCycle: billingCycle,
				}
				: {
					companyId: company.id,
					currentPlan,
					isChangePlanDrawerOpen: true,
					pendingBillingCycle: billingCycle,
					pendingPlanId,
				},
		);
	}

	return (
		<div className="grid gap-4">
			<Panel
				title="Current Plan"
				actions={
					<SmallButton onClick={openChangePlanDrawer}>
						Change Plan
					</SmallButton>
				}
			>
				<div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
					<div className="flex gap-4">
						<span className="flex h-14 w-14 items-center justify-center rounded-lg bg-purple-500/12 text-purple-700">
							<Database className="h-7 w-7" aria-hidden="true" />
						</span>
						<div>
							<div className="flex flex-wrap items-center gap-2">
								<h3 className="text-base font-bold text-darknavy">
									{currentPlan.name}
								</h3>
								<span className="rounded-md bg-purple-500/12 px-2 py-1 text-xs font-bold text-purple-700">
									Current Plan
								</span>
							</div>
							<p className="mt-3 max-w-sm text-sm font-medium leading-6 text-darknavy/65">
								{currentPlan.description}
							</p>
						</div>
					</div>
					<div className="grid gap-4 md:grid-cols-2">
						<IconDetail icon={GitBranch} label="Billing Cycle" value={currentPlan.billingCycle} />
						<IconDetail
							icon={Edit3}
							label="Status"
							value={<MasterCompanyStatusBadge status={company.status} />}
						/>
						<IconDetail icon={CalendarDays} label="Plan Start Date" value={company.planStartDate} />
						<IconDetail
							icon={CalendarDays}
							label="Next Renewal Date"
							value={`${company.nextRenewalDate} (${company.nextRenewalHelper})`}
						/>
						<IconDetail icon={CreditCard} label="Payment Status" value={<PaidBadge />} />
						<IconDetail icon={Database} label="Amount" value={currentPlan.amount} />
					</div>
				</div>
			</Panel>
			<Panel
				title="Plan Usage"
				actions={<SmallButton>View Usage Details</SmallButton>}
				description="Current branch, employee, and storage usage for this company."
			>
				<div className="grid gap-5 lg:grid-cols-3">
					<UsageCount
						icon={MapPin}
						label="Branches"
						helper="Current branches"
						tone="emerald"
						value={String(company.branchCount)}
					/>
					<UsageCount
						icon={Users}
						label="Employees"
						helper="Current employees"
						tone="purple"
						value={String(company.userCount)}
					/>
					<UsageMeter
						colorClassName="bg-orange-500"
						icon={Database}
						label="Storage"
						percent={storageUsagePercent}
						value={`${formatStorageGb(
							company.storageUsedGb,
						)} / ${formatStorageGb(company.storageTotalGb)}`}
					/>
				</div>
			</Panel>
			<div className="grid gap-4 xl:grid-cols-[0.8fr_1.2fr]">
				<PlanFeaturesPanel />
				<PlanHistoryPanel />
			</div>
			<ChangeSubscriptionPlanDrawer
				currentBillingCycle={currentPlan.billingCycle}
				currentPlanId={currentPlan.id}
				isOpen={isChangePlanDrawerOpen}
				onApply={applyPendingPlan}
				onClose={closeChangePlanDrawer}
				onSelectBillingCycle={selectPendingBillingCycle}
				onSelectPlan={selectPendingPlan}
				pendingBillingCycle={pendingBillingCycle}
				pendingPlanId={pendingPlanId}
			/>
		</div>
	);
}

