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
import { getMasterPromotionViewHref } from "@gr8books/frontend/platform/constants/master/promotions/MasterPromotionConstants";
import {
	formatMasterPromotionValue,
	getMasterPromotionById,
} from "@gr8books/frontend/platform/data/master/promotions/MasterPromotionData";
import { formatMasterSubscriberPromotionDate } from "@gr8books/frontend/platform/data/master/subscriber-promotions/MasterSubscriberPromotionData";
import {
	createMasterSubscriberManagementBranchFormValues,
	createMasterSubscriberManagementCompanyUsers,
	MasterSubscriberManagementActivities,
	MasterSubscriberManagementInvoices,
	MasterSubscriberManagementStorageBranches,
	MasterSubscriberManagementStorageBreakdown,
	getMasterSubscriberManagementPromotionUsage,
	getMasterSubscriberManagementCompaniesForSubscriber,
	getMasterSubscriberManagementCompany,
	getMasterSubscriberManagementSubscriber,
} from "@gr8books/frontend/platform/data/master/subscriber-management/MasterSubscriberManagementData";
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
import { MasterSubscriberPromotionStatusBadge } from "@gr8books/frontend/platform/ui/master/subscriber-promotions/MasterSubscriberPromotionBadges";
import {
	DateRangePicker,
	type DateRangeValue,
} from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

import { Panel, SmallButton, IconButton, ProgressBar, BillingCard, InlineStat, InvoiceStatusBadge, EnabledBadge, HistoryStatus, InfoIcon } from "./MasterSubscriberManagementUiParts";
import { getUsagePercent, formatStorageGb, createStorageBreakdownRows, createStorageBranchRows, getToneClassName, getStorageToneBar } from "./MasterSubscriberManagementDataParts";

export function StorageSection({
	company,
}: {
	company: MasterSubscriberManagementCompanyRecord;
}) {
	const usedPercent = getUsagePercent(
		company.storageUsedGb,
		company.storageTotalGb,
	);
	const storageBreakdownRows = createStorageBreakdownRows(
		company.storageUsedGb,
	);

	return (
		<div className="grid gap-4">
			<div className="grid gap-4 xl:grid-cols-[0.9fr_1.2fr_0.9fr]">
				<Panel title="Storage Usage" titleAddon={<InfoIcon />}>
					<div className="flex flex-col items-center gap-6 sm:flex-row">
						<div
							className="grid h-32 w-32 shrink-0 place-items-center rounded-full"
							style={{
								background: `conic-gradient(rgb(var(--skyblue-rgb)) 0deg ${usedPercent * 3.6
									}deg, rgba(33,39,56,0.1) ${usedPercent * 3.6
									}deg 360deg)`,
							}}
						>
							<div className="grid h-24 w-24 place-items-center rounded-full bg-white text-center">
								<span className="text-2xl font-bold text-darknavy">
									{usedPercent}%
								</span>
								<span className="-mt-4 text-xs font-bold text-darknavy/65">
									Used
								</span>
							</div>
						</div>
						<div className="grid gap-3 text-sm font-semibold text-darknavy">
							<p>
								<span className="text-xl font-bold">
									{formatStorageGb(company.storageUsedGb)}
								</span>{" "}
								/ {formatStorageGb(company.storageTotalGb)}
							</p>
							<p className="text-darknavy/62">Total Storage</p>
							<p className="text-darknavy/70">
								Used {formatStorageGb(company.storageUsedGb)}
							</p>
							<p className="text-darknavy/70">
								Available {formatStorageGb(company.storageAvailableGb)}
							</p>
						</div>
					</div>
					<div className="mt-6 rounded-lg bg-emerald-500/12 p-3 text-sm font-semibold text-emerald-700">
						You have {formatStorageGb(company.storageAvailableGb)} of storage available.
					</div>
				</Panel>
				<Panel title="Storage Breakdown" titleAddon={<InfoIcon />}>
					<div className="overflow-x-auto">
						<div className="grid min-w-[22rem] gap-4">
							{storageBreakdownRows.map((item) => (
								<div
									key={item.category}
									className="grid grid-cols-[7rem_1fr_5rem_4rem] items-center gap-3 text-sm"
								>
									<span className="font-semibold text-darknavy/72">
										{item.category}
									</span>
									<span className="h-2 rounded-full bg-darknavy/10">
										<span
											className={joinClasses(
												"block h-2 rounded-full",
												item.colorClassName,
											)}
											style={{ width: `${item.percentage}%` }}
										/>
									</span>
									<span className="font-bold text-darknavy">{item.used}</span>
									<span className="text-right font-bold text-darknavy">
										{item.percentage}%
									</span>
								</div>
							))}
							<div className="grid grid-cols-[7rem_1fr_5rem_4rem] border-t border-darknavy/10 pt-3 text-sm font-bold text-darknavy">
								<span>Total</span>
								<span />
								<span>{formatStorageGb(company.storageUsedGb)}</span>
								<span className="text-right">100%</span>
							</div>
						</div>
					</div>
				</Panel>
				<StorageActionsPanel />
			</div>
			<div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_18rem]">
				<TopBranchUsagePanel storageUsedGb={company.storageUsedGb} />
				<StorageDetailsPanel company={company} />
			</div>
		</div>
	);
}

export function BillingInvoicesSection({
	company,
}: {
	company: MasterSubscriberManagementCompanyRecord;
}) {
	return (
		<div className="grid gap-4">
			<div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-4">
				<BillingCard title="Current Plan" value="$299 / month" icon={CreditCard}>
					<p className="mt-4 text-xs font-semibold text-darknavy/65">
						Next renewal on
					</p>
					<p className="mt-1 text-sm font-bold text-darknavy">June 12, 2024</p>
					<SmallButton className="mt-5 w-full">View Plan Details</SmallButton>
				</BillingCard>
				<BillingCard title="Current Period" value="May 12, 2024 - Jun 12, 2024" icon={CalendarDays}>
					<span className="mt-3 inline-flex rounded-md bg-emerald-500/14 px-2 py-1 text-xs font-bold text-emerald-700">
						21 days remaining
					</span>
					<p className="mt-5 border-t border-darknavy/10 pt-4 text-sm font-bold text-darknavy">
						Billing cycle Monthly
					</p>
				</BillingCard>
				<BillingCard title="Amount Due" value="$0.00" valueClassName="text-emerald-700" icon={CreditCard}>
					<p className="mt-3 text-sm font-semibold text-darknavy/65">
						No payment due
					</p>
					<SmallButton className="mt-8 w-full">View Invoices</SmallButton>
				</BillingCard>
				<BillingCard title="Payment Method" value="•••• •••• •••• 4242" icon={CreditCard}>
					<p className="mt-4 text-sm font-semibold text-darknavy/65">
						Expires 04/28
					</p>
					<SmallButton className="mt-7 w-full">Manage Payment Methods</SmallButton>
				</BillingCard>
			</div>
			<PromotionsUsedPanel company={company} />
			<div className="grid gap-4 2xl:grid-cols-[minmax(0,1fr)_20rem]">
				<InvoicesPanel company={company} />
				<BillingSummaryPanel company={company} />
			</div>
		</div>
	);
}

export function PromotionsUsedPanel({
	company,
}: {
	company: MasterSubscriberManagementCompanyRecord;
}) {
	const promotionsUsed = getMasterSubscriberManagementPromotionUsage(
		company,
	).flatMap((usage) => {
		const promotion = getMasterPromotionById(usage.promotionId);

		return promotion ? [{ promotion, usage }] : [];
	});
	const totalDeduction = promotionsUsed.reduce(
		(total, item) => total + item.usage.deductionAmount,
		0,
	);

	return (
		<Panel
			title="Promotions Used"
			description="Promotions redeemed against this company's invoices."
			icon={Tag}
			actions={
				<div className="flex flex-wrap items-center gap-2">
					<span className="rounded-md bg-citron/35 px-2.5 py-1 text-xs font-bold text-darknavy ring-1 ring-citron/50">
						{promotionsUsed.length} used
					</span>
					<span className="rounded-md bg-emerald-500/14 px-2.5 py-1 text-xs font-bold text-emerald-700">
						Total deduction {formatBillingDeduction(totalDeduction)}
					</span>
				</div>
			}
		>
			{promotionsUsed.length > 0 ? (
				<div className="grid gap-3 lg:grid-cols-2">
					{promotionsUsed.map(({ promotion, usage }) => (
						<article
							key={usage.id}
							className="min-w-0 rounded-lg border border-darknavy/10 bg-offwhite/60 p-4"
						>
							<div className="flex flex-wrap items-start justify-between gap-3">
								<div className="min-w-0">
									<div className="flex flex-wrap items-center gap-2">
										<Link
											href={getMasterPromotionViewHref(promotion.id)}
											className="truncate text-sm font-bold text-darknavy transition hover:text-[var(--skyblue)]"
										>
											{promotion.name}
										</Link>
										<MasterSubscriberPromotionStatusBadge status="Used" />
									</div>
									<p className="mt-1 text-xs font-semibold uppercase tracking-wide text-darknavy/45">
										{promotion.type} · {promotion.code}
									</p>
								</div>
								<span className="rounded-md bg-emerald-500/14 px-2.5 py-1 text-sm font-bold text-emerald-700">
									{formatMasterPromotionValue(promotion)}
								</span>
							</div>
							<p className="mt-3 text-sm font-medium leading-6 text-darknavy/62">
								{promotion.description}
							</p>
							<div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-darknavy/10 pt-3 text-xs font-semibold text-darknavy/60">
								<span>
									Used {formatMasterSubscriberPromotionDate(usage.usedAt)}
								</span>
								<span>Invoice {usage.invoiceNo}</span>
							</div>
							<div className="mt-3 flex items-center justify-between rounded-md bg-white px-3 py-2 text-sm">
								<span className="font-semibold text-darknavy/65">
									Invoice deduction
								</span>
								<span className="font-bold text-emerald-700">
									-{formatBillingDeduction(usage.deductionAmount)}
								</span>
							</div>
						</article>
					))}
				</div>
			) : (
				<div className="rounded-lg border border-dashed border-darknavy/15 p-5 text-sm font-semibold text-darknavy/55">
					No promotions have been used for this company.
				</div>
			)}
		</Panel>
	);
}

export function formatBillingDeduction(value: number) {
	return new Intl.NumberFormat("en-US", {
		currency: "USD",
		style: "currency",
	}).format(value);
}

export function RecentActivityPanel() {
	return (
		<Panel
			title="Recent Activity"
			actions={<SmallButton>View All Activity</SmallButton>}
		>
			<div className="grid gap-4 lg:grid-cols-4">
				{MasterSubscriberManagementActivities.map((activity) => (
					<div key={activity.id} className="relative flex gap-3">
						<span
							className={joinClasses(
								"flex h-10 w-10 shrink-0 items-center justify-center rounded-lg",
								getToneClassName(activity.tone),
							)}
						>
							<CheckCircle2 className="h-5 w-5" aria-hidden="true" />
						</span>
						<span className="min-w-0">
							<span className="block text-sm font-bold leading-6 text-darknavy">
								{activity.label}
							</span>
							<span className="mt-1 block text-xs font-semibold text-darknavy/60">
								{activity.date}
							</span>
						</span>
					</div>
				))}
			</div>
		</Panel>
	);
}

export function PlanFeaturesPanel() {
	const features = [
		"Unlimited Invoices",
		"Advanced Reporting",
		"Multi-Branch Management",
		"Role-Based Access Control",
		"API Access",
		"Custom Fields",
		"Data Export",
		"Priority Support",
	];

	return (
		<Panel title="Plan Features">
			<div className="grid gap-3 sm:grid-cols-2">
				{features.map((feature) => (
					<span
						key={feature}
						className="inline-flex items-center gap-2 text-sm font-semibold text-darknavy/72"
					>
						<CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
						{feature}
					</span>
				))}
			</div>
			<Link
				href="#"
				className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[var(--skyblue)]"
			>
				View all features
				<ArrowRight className="h-4 w-4" aria-hidden="true" />
			</Link>
		</Panel>
	);
}

export function PlanHistoryPanel() {
	const rows = [
		["Accounting + Inventory", "Monthly", "$499.00", "May 12, 2024", "Jun 12, 2024", "Active"],
		["Inventory", "Monthly", "$399.00", "Apr 12, 2024", "May 12, 2024", "Completed"],
		["Accounting", "Monthly", "$399.00", "Mar 12, 2024", "Apr 12, 2024", "Completed"],
	];

	return (
		<Panel title="Plan History" actions={<SmallButton>View All History</SmallButton>}>
			<div className="overflow-x-auto">
				<table className="w-full min-w-[42rem] text-left text-sm">
					<thead className="bg-offwhite text-xs font-bold text-darknavy/70">
						<tr>
							{["Plan Name", "Billing Cycle", "Amount", "Start Date", "End Date", "Status"].map((heading) => (
								<th key={heading} className="px-3 py-3">{heading}</th>
							))}
						</tr>
					</thead>
					<tbody className="divide-y divide-darknavy/10">
						{rows.map((row) => (
							<tr key={`${row[0]}-${row[3]}`}>
								{row.map((cell, index) => (
									<td key={`${cell}-${index}`} className="px-3 py-3 font-semibold text-darknavy">
										{index === 5 ? <HistoryStatus value={cell} /> : cell}
									</td>
								))}
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</Panel>
	);
}

export function StorageActionsPanel() {
	const actions = [
		{ helper: "Browse and manage company files", icon: Folder, label: "View Files" },
		{ helper: "Increase your storage limit", icon: Upload, label: "Upgrade Storage" },
		{ helper: "Free up storage space", icon: Trash2, label: "Clear Unused Files" },
	];

	return (
		<Panel title="Actions">
			<div className="grid gap-3">
				{actions.map((action) => {
					const Icon = action.icon;

					return (
						<button
							key={action.label}
							type="button"
							className="flex items-center gap-3 rounded-lg border border-darknavy/10 bg-offwhite/60 p-3 text-left transition hover:bg-skyblue/10"
						>
							<Icon className="h-5 w-5 text-[var(--skyblue)]" aria-hidden="true" />
							<span className="min-w-0 flex-1">
								<span className="block text-sm font-bold text-darknavy">
									{action.label}
								</span>
								<span className="mt-1 block text-xs font-semibold text-darknavy/60">
									{action.helper}
								</span>
							</span>
							<ArrowRight className="h-4 w-4 text-darknavy/45" aria-hidden="true" />
						</button>
					);
				})}
			</div>
			<div className="mt-5 flex items-center justify-between text-xs font-semibold text-darknavy/65">
				<span>Last cleanup: May 12, 2024</span>
				<span className="rounded-md bg-emerald-500/14 px-2 py-1 text-emerald-700">
					0.1 GB freed
				</span>
			</div>
		</Panel>
	);
}

export function TopBranchUsagePanel({
	storageUsedGb,
}: {
	storageUsedGb: number;
}) {
	const branchStorageRows = createStorageBranchRows(storageUsedGb);

	return (
		<Panel title="Top Branch Usage" titleAddon={<InfoIcon />}>
			<div className="overflow-x-auto">
				<table className="w-full min-w-[48rem] text-left text-sm">
					<thead className="bg-offwhite text-xs font-bold text-darknavy/70">
						<tr>
							<th className="px-3 py-3">Branch</th>
							<th className="px-3 py-3">Used Storage</th>
							<th className="px-3 py-3">% of Total Used</th>
							<th className="px-3 py-3">Files</th>
							<th className="px-3 py-3">Last Activity</th>
							<th className="px-3 py-3" />
						</tr>
					</thead>
					<tbody className="divide-y divide-darknavy/10">
						{branchStorageRows.map((branch) => (
							<tr key={branch.id}>
								<td className="px-3 py-3">
									<span className="block font-bold text-darknavy">
										{branch.branch}
									</span>
									<span className="mt-1 block text-xs font-semibold text-darknavy/55">
										{branch.address}
									</span>
								</td>
								<td className="px-3 py-3">
									<span className="block font-bold text-darknavy">
										{branch.used}
									</span>
									<ProgressBar
										colorClassName={getStorageToneBar(branch.tone)}
										percent={branch.percentage}
									/>
								</td>
								<td className="px-3 py-3 font-bold text-darknavy">
									{branch.percentage}%
								</td>
								<td className="px-3 py-3 font-bold text-darknavy">
									{branch.files}
								</td>
								<td className="px-3 py-3 font-semibold text-darknavy/65">
									{branch.lastActivity}
								</td>
								<td className="px-3 py-3">
									<SmallButton>View Files</SmallButton>
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
			<div className="mt-5 text-center">
				<SmallButton>View All Branches</SmallButton>
			</div>
		</Panel>
	);
}

export function StorageDetailsPanel({
	company,
}: {
	company: MasterSubscriberManagementCompanyRecord;
}) {
	return (
		<Panel title="Storage Details">
			<div className="grid gap-4 text-sm">
				<InlineStat
					label="Total Storage"
					value={formatStorageGb(company.storageTotalGb)}
				/>
				<InlineStat
					label="Used Storage"
					value={formatStorageGb(company.storageUsedGb)}
				/>
				<InlineStat
					label="Available Storage"
					value={formatStorageGb(company.storageAvailableGb)}
				/>
				<div className="border-t border-darknavy/10 pt-4" />
				<InlineStat label="Auto Cleanup" value={<EnabledBadge />} />
				<InlineStat label="Next Cleanup" value="May 26, 2024" />
				<div className="border-t border-darknavy/10 pt-4" />
				<InlineStat label="File Versioning" value={<EnabledBadge />} />
				<InlineStat label="Retention Period" value="30 days" />
			</div>
		</Panel>
	);
}

const AllFilterValue = "All" as const;

export function InvoicesPanel({
	company,
}: {
	company: MasterSubscriberManagementCompanyRecord;
}) {
	const [dateRange, setDateRange] = useState<DateRangeValue>({
		from: "",
		to: "",
	});
	const [statusFilter, setStatusFilter] = useState<
		MasterSubscriberManagementInvoiceRecord["status"] | typeof AllFilterValue
	>(AllFilterValue);
	const promotionUsageByInvoice = new Map(
		getMasterSubscriberManagementPromotionUsage(company).map((usage) => [
			usage.invoiceNo,
			usage,
		]),
	);
	const filteredInvoices = MasterSubscriberManagementInvoices.filter((invoice) => {
		const invoiceDate = getInvoiceIsoDate(invoice.date);
		const matchesStatus =
			statusFilter === AllFilterValue || invoice.status === statusFilter;
		const matchesFrom = !dateRange.from || invoiceDate >= dateRange.from;
		const matchesTo = !dateRange.to || invoiceDate <= dateRange.to;

		return matchesStatus && matchesFrom && matchesTo;
	});
	const invoiceRows = filteredInvoices.map((invoice) => {
		const promotionUsage = promotionUsageByInvoice.get(invoice.id);
		const promotion = promotionUsage
			? getMasterPromotionById(promotionUsage.promotionId)
			: undefined;
		const deduction = promotionUsage?.deductionAmount ?? 0;

		return {
			deduction,
			invoice,
			promotion,
			promotionUsage,
			totalAmount: Math.max(0, invoice.originalAmount - deduction),
		};
	});
	const hasFilters =
		statusFilter !== AllFilterValue || Boolean(dateRange.from || dateRange.to);

	function clearInvoiceFilters() {
		setDateRange({ from: "", to: "" });
		setStatusFilter(AllFilterValue);
	}

	return (
		<Panel
			title="Invoices"
			description="View and download all invoices for this company."
			stackHeader
			actions={
				<div className="grid w-full min-w-0 gap-3 sm:grid-cols-2">
					<DateRangePicker
						label="Invoice date"
						onChange={setDateRange}
						placeholder="All invoice dates"
						referenceDate="2024-05-12"
						startMonth="2024-05-12"
						value={dateRange}
					/>
					<label className="relative block min-w-0">
						<span className="absolute -top-2 left-3 z-10 bg-white px-1 text-xs font-semibold text-darknavy/70">
							Status
						</span>
						<select
							value={statusFilter}
							onChange={(event) =>
								setStatusFilter(
									event.target.value as
										| MasterSubscriberManagementInvoiceRecord["status"]
										| typeof AllFilterValue,
								)
							}
							className="h-12 w-full rounded-lg border border-darknavy/10 bg-white px-3 text-sm font-semibold text-darknavy shadow-sm shadow-darknavy/5 outline-none transition focus:border-[rgb(var(--skyblue-rgb)/0.45)] focus:ring-4 focus:ring-[rgb(var(--skyblue-rgb)/0.16)]"
						>
							<option value={AllFilterValue}>All</option>
							<option value="Paid">Paid</option>
							<option value="Due">Due</option>
						</select>
					</label>
					<button
						type="button"
						disabled={!hasFilters}
						onClick={clearInvoiceFilters}
						className="inline-flex h-12 items-center justify-center rounded-lg border border-darknavy/10 bg-white px-4 text-sm font-semibold text-darknavy/70 shadow-sm shadow-darknavy/5 transition hover:bg-skyblue/10 disabled:cursor-not-allowed disabled:opacity-40 sm:col-span-2"
					>
						Clear
					</button>
				</div>
			}
		>
			<div className="grid gap-3 @min-[70rem]:hidden">
				{invoiceRows.map(
					({ deduction, invoice, promotion, promotionUsage, totalAmount }) => (
						<article
							key={invoice.id}
							className="min-w-0 rounded-lg border border-darknavy/10 bg-white p-4 shadow-sm shadow-darknavy/5"
						>
							<div className="flex min-w-0 items-start justify-between gap-3">
								<div className="min-w-0">
									<p className="truncate text-sm font-bold text-darknavy">
										{invoice.id}
									</p>
									<p className="mt-1 text-xs font-semibold text-darknavy/55">
										{invoice.date}
									</p>
								</div>
								<InvoiceStatusBadge status={invoice.status} />
							</div>
							<div className="mt-4 grid gap-3 border-t border-darknavy/10 pt-4 sm:grid-cols-2">
								<InvoiceCardDetail
									label="Description"
									value={invoice.description}
								/>
								<InvoiceCardDetail
									label="Billing Period"
									value={invoice.billingPeriod}
								/>
								<InvoiceCardDetail
									label="Promotion Used"
									value={
										promotion && promotionUsage ? (
											<span>
												<span className="block">{promotion.name}</span>
												<span className="mt-1 block text-xs text-darknavy/45">
													{promotion.code}
													<span className="px-1 text-darknavy/25">·</span>
													<span className="text-emerald-700">
														-{formatBillingDeduction(deduction)}
													</span>
												</span>
											</span>
										) : (
											"None"
										)
									}
								/>
								<InvoiceCardDetail
									label="Amount"
									value={
										<span>
											{deduction > 0 ? (
												<span className="block text-xs text-darknavy/45 line-through">
													{formatBillingDeduction(invoice.originalAmount)}
												</span>
											) : null}
											<span className="mt-1 block">
												{formatBillingDeduction(totalAmount)}
											</span>
										</span>
									}
								/>
							</div>
							<div className="mt-4 flex justify-end gap-2 border-t border-darknavy/10 pt-4">
								<IconButton icon={Download} label="Download invoice" />
								<IconButton icon={FileText} label="View invoice" />
							</div>
						</article>
					),
				)}
				{invoiceRows.length === 0 ? (
					<div className="rounded-lg border border-dashed border-darknavy/15 px-4 py-10 text-center text-sm font-semibold text-darknavy/55">
						No invoices match the selected date range and status.
					</div>
				) : null}
			</div>
			<div className="hidden overflow-x-auto @min-[70rem]:block">
				<table className="w-full min-w-[66rem] text-left text-sm">
					<thead className="bg-offwhite text-xs font-bold text-darknavy/70">
						<tr>
							{["Invoice #", "Date", "Description", "Billing Period", "Promotion Used", "Amount", "Status", "Actions"].map((heading) => (
								<th key={heading} className="px-3 py-3">{heading}</th>
							))}
						</tr>
					</thead>
					<tbody className="divide-y divide-darknavy/10">
						{invoiceRows.map(
							({ deduction, invoice, promotion, promotionUsage, totalAmount }) => (
								<tr key={invoice.id}>
								<td className="px-3 py-3 font-bold text-darknavy">
									{invoice.id}
								</td>
								<td className="px-3 py-3 font-semibold text-darknavy/72">
									{invoice.date}
								</td>
								<td className="px-3 py-3 font-semibold text-darknavy/72">
									{invoice.description}
								</td>
								<td className="px-3 py-3 font-semibold text-darknavy/72">
									{invoice.billingPeriod}
								</td>
								<td className="px-3 py-3">
									{promotion && promotionUsage ? (
										<div className="min-w-40">
											<p className="font-bold text-darknavy">
												{promotion.name}
											</p>
											<p className="mt-1 text-xs font-semibold text-darknavy/45">
												{promotion.code}
												<span className="px-1 text-darknavy/25">·</span>
												<span className="text-emerald-700">
													-{formatBillingDeduction(deduction)}
												</span>
											</p>
										</div>
									) : (
										<span className="text-sm font-semibold text-darknavy/45">
											None
										</span>
									)}
								</td>
								<td className="px-3 py-3">
									<div className="min-w-24">
										{deduction > 0 ? (
											<p className="text-xs font-semibold text-darknavy/45 line-through">
												{formatBillingDeduction(invoice.originalAmount)}
											</p>
										) : null}
										<p className="mt-1 font-bold text-darknavy">
											{formatBillingDeduction(totalAmount)}
										</p>
									</div>
								</td>
								<td className="px-3 py-3">
									<InvoiceStatusBadge status={invoice.status} />
								</td>
								<td className="px-3 py-3">
									<div className="flex gap-2">
										<IconButton icon={Download} label="Download invoice" />
										<IconButton icon={FileText} label="View invoice" />
									</div>
								</td>
								</tr>
							),
						)}
						{invoiceRows.length === 0 ? (
							<tr>
								<td
									colSpan={8}
									className="px-4 py-10 text-center text-sm font-semibold text-darknavy/55"
								>
									No invoices match the selected date range and status.
								</td>
							</tr>
						) : null}
					</tbody>
				</table>
			</div>
			<div className="mt-4 border-t border-darknavy/10 pt-4 text-sm font-semibold text-darknavy/60">
				Showing {filteredInvoices.length} of{" "}
				{MasterSubscriberManagementInvoices.length} invoices
			</div>
		</Panel>
	);
}

export function InvoiceCardDetail({
	label,
	value,
}: {
	label: string;
	value: ReactNode;
}) {
	return (
		<div className="min-w-0">
			<p className="text-xs font-semibold text-darknavy/55">{label}</p>
			<div className="mt-1 break-words text-sm font-bold text-darknavy">
				{value}
			</div>
		</div>
	);
}

export function getInvoiceIsoDate(value: string) {
	const parsedDate = new Date(value);

	if (Number.isNaN(parsedDate.getTime())) {
		return "";
	}

	return [
		parsedDate.getFullYear(),
		String(parsedDate.getMonth() + 1).padStart(2, "0"),
		String(parsedDate.getDate()).padStart(2, "0"),
	].join("-");
}

export function BillingSummaryPanel({
	company,
}: {
	company: MasterSubscriberManagementCompanyRecord;
}) {
	const subtotal = 299;
	const discount = getMasterSubscriberManagementPromotionUsage(company).reduce(
		(total, usage) => total + usage.deductionAmount,
		0,
	);
	const total = Math.max(0, subtotal - discount);

	return (
		<Panel title="Billing Summary" description="Overview of your current billing.">
			<div className="grid gap-4 text-sm">
				<InlineStat label="Subtotal" value={formatBillingDeduction(subtotal)} />
				<InlineStat
					label="Promotion Deductions"
					value={`-${formatBillingDeduction(discount)}`}
					valueClassName="text-emerald-700"
				/>
				<InlineStat label="Tax (0%)" value="$0.00" />
				<div className="border-t border-darknavy/10 pt-4">
					<InlineStat
						label="Total"
						value={`${formatBillingDeduction(total)} USD`}
						strong
					/>
				</div>
				<InlineStat
					label="Amount Paid"
					value={formatBillingDeduction(total)}
				/>
				<InlineStat label="Amount Due" value="$0.00" valueClassName="text-emerald-700" />
			</div>
			<div className="mt-6 rounded-lg border border-darknavy/10 bg-offwhite/70 p-4">
				<h3 className="text-sm font-bold text-darknavy">
					Need to update billing info?
				</h3>
				<p className="mt-2 text-xs font-semibold leading-5 text-darknavy/62">
					Update your company billing details or download receipts.
				</p>
				<SmallButton className="mt-4 w-full">Manage Billing Details</SmallButton>
			</div>
		</Panel>
	);
}

