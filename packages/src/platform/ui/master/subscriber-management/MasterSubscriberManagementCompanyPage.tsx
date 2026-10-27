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
import { useRouter } from "next/navigation";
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
import {
	MasterBranchStatusBadge,
	MasterBranchTypeBadge,
	MasterCompanyStatusBadge,
	MasterSubscriberIcon,
	MasterSubscriberInitialsAvatar,
	MasterUserStatusBadge,
} from "@gr8books/frontend/platform/ui/master/subscriber-management/MasterSubscriberManagementBadges";
import { MasterSubscriberAccountTabBar } from "@gr8books/frontend/platform/ui/master/subscriber-management/MasterSubscriberAccountTabBar";
import { MasterSubscriberProfileHeader } from "@gr8books/frontend/platform/ui/master/subscriber-management/MasterSubscriberProfileHeader";
import { ModuleSearchCardList } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleSearchCardList";
import { ModuleTooltip } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleTooltip";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

import { CompanySectionTabs, CompanyInformationSection, SubscriptionPlanSection } from "./MasterSubscriberManagementCompanyInformationParts";
import { BranchesSection, getCompanyInformationEditFormId, CompanyInformationEditSection } from "./MasterSubscriberManagementCompanyEditParts";
import { UsersSection } from "./MasterSubscriberManagementUserParts";
import { StorageSection, BillingInvoicesSection } from "./MasterSubscriberManagementBillingParts";

export type MasterSubscriberBranchTableColumnKey = keyof Pick<
	MasterSubscriberManagementBranchRecord,
	"addedOn" | "address" | "name" | "status" | "users"
>;

export type MasterSubscriberUserTableColumnKey =
	| keyof Pick<
		MasterSubscriberManagementUserRecord,
		"addedOn" | "email" | "name" | "status"
	>
	| "branchAccess"
	| "lastActive";

export type MasterSubscriberSubscriptionPlanDisplay =
	MasterSubscriberManagementSubscriptionPlanOption & {
		amount: string;
		billingCycle: MasterSubscriberManagementSubscriptionBillingCycle;
	};

export type MasterSubscriberSubscriptionPlanState = {
	companyId: string;
	currentPlan: MasterSubscriberSubscriptionPlanDisplay;
	isChangePlanDrawerOpen: boolean;
	pendingBillingCycle: MasterSubscriberManagementSubscriptionBillingCycle;
	pendingPlanId: string;
};

export const MasterSubscriberBranchPaginationStorageKey =
	"master-subscriber-management-branches";

export const MasterSubscriberUserPaginationStorageKey =
	"master-subscriber-management-users";

export const MasterSubscriberBranchTableColumns = [
	{ key: "name", label: "Branch Name", className: "w-[18rem]" },
	{ key: "address", label: "Address", className: "w-[28rem]" },
	{ key: "users", label: "Users", className: "w-[8rem]" },
	{ key: "status", label: "Status", className: "w-[10rem]" },
	{ key: "addedOn", label: "Added On", className: "w-[12rem]" },
	{ label: "Actions", className: "w-[9rem] text-center" },
] as const satisfies readonly (
	| {
		className: string;
		key: MasterSubscriberBranchTableColumnKey;
		label: string;
	}
	| { className: string; label: string }
)[];

export const MasterSubscriberUserTableColumns = [
	{ key: "name", label: "User", className: "w-[18rem]" },
	{ key: "email", label: "Email", className: "w-[18rem]" },
	{ key: "branchAccess", label: "Branch Access", className: "w-[18rem]" },
	{ key: "status", label: "Status", className: "w-[10rem]" },
	{ key: "lastActive", label: "Last Active", className: "w-[12rem]" },
	{ key: "addedOn", label: "Added On", className: "w-[12rem]" },
	{ label: "Actions", className: "w-[13rem] text-center" },
] as const satisfies readonly (
	| {
		className: string;
		key: MasterSubscriberUserTableColumnKey;
		label: string;
	}
	| { className: string; label: string }
)[];

const CompanyInformationSectionKey = "company-information";

export function MasterSubscriberManagementCompanyPage({
	branchDrawerMode,
	branchId,
	companyId,
	isEditingCompanyInformation = false,
	recordId,
	section,
	userDrawerMode,
	userId,
}: {
	branchDrawerMode?: "add" | "edit";
	branchId?: string;
	companyId?: string;
	isEditingCompanyInformation?: boolean;
	recordId: string;
	section: MasterSubscriberManagementCompanySection;
	userDrawerMode?: "add" | "edit" | "view";
	userId?: string;
}) {
	const subscriber = getMasterSubscriberManagementSubscriber(recordId);
	const companies =
		getMasterSubscriberManagementCompaniesForSubscriber(recordId);
	const company = getMasterSubscriberManagementCompany(recordId, companyId);
	const [companyStatusOverrides, setCompanyStatusOverrides] = useState<
		Record<string, MasterSubscriberManagementCompanyStatus>
	>({});
	const displayedCompanies = companies.map((item) => ({
		...item,
		status: companyStatusOverrides[item.id] ?? item.status,
	}));
	const displayedCompany =
		displayedCompanies.find((item) => item.id === company.id) ?? company;

	function updateCompanyStatus(status: MasterSubscriberManagementCompanyStatus) {
		setCompanyStatusOverrides((current) => ({
			...current,
			[company.id]: status,
		}));
	}

	return (
		<section className="grid min-w-0 gap-5">
			<MasterSubscriberProfileHeader subscriber={subscriber} />
			<div className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm shadow-darknavy/5">
				<MasterSubscriberAccountTabBar
					activeTab={CompanyInformationSectionKey}
					companyId={company.id}
					recordId={subscriber.id}
					showBottomBorder={false}
				/>
			</div>
			<div className="grid gap-4 xl:grid-cols-[22rem_minmax(0,1fr)]">
				<SubscriberCompanySidebar
					companies={displayedCompanies}
					recordId={subscriber.id}
					selectedCompanyId={displayedCompany.id}
				/>
				<div className="min-w-0 rounded-lg border border-darknavy/10 bg-white shadow-sm shadow-darknavy/5">
					<CompanyPanelHeader
						company={displayedCompany}
						isEditingCompanyInformation={isEditingCompanyInformation}
						onStatusChange={updateCompanyStatus}
						recordId={subscriber.id}
						section={section}
					/>
					<CompanySectionTabs
						activeSection={section}
						company={displayedCompany}
						recordId={subscriber.id}
					/>
					<div className="p-4 xl:p-5">
						{section === CompanyInformationSectionKey && isEditingCompanyInformation ? (
							<CompanyInformationEditSection
								key={displayedCompany.id}
								company={displayedCompany}
								recordId={subscriber.id}
							/>
						) : null}
						{section === CompanyInformationSectionKey && !isEditingCompanyInformation ? (
							<CompanyInformationSection company={displayedCompany} />
						) : null}
						{section === "subscription-and-plan" ? (
							<SubscriptionPlanSection company={displayedCompany} />
						) : null}
						{section === "branches" ? (
							<BranchesSection
								branchDrawerMode={branchDrawerMode}
								branchId={branchId}
								company={displayedCompany}
								recordId={subscriber.id}
							/>
						) : null}
						{section === "users" ? (
							<UsersSection
								company={displayedCompany}
								recordId={subscriber.id}
								userDrawerMode={userDrawerMode}
								userId={userId}
							/>
						) : null}
						{section === "storage" ? (
							<StorageSection company={displayedCompany} />
						) : null}
						{section === "billing-and-invoices" ? (
							<BillingInvoicesSection company={displayedCompany} />
						) : null}
					</div>
				</div>
			</div>
		</section>
	);
}

function SubscriberCompanySidebar({
	companies,
	recordId,
	selectedCompanyId,
}: {
	companies: MasterSubscriberManagementCompanyRecord[];
	recordId: string;
	selectedCompanyId: string;
}) {
	const router = useRouter();
	const tones = ["blue", "orange", "cyan", "orange", "purple"] as const;

	return (
		<ModuleSearchCardList
			bodyClassName="overflow-x-auto xl:overflow-x-hidden xl:overflow-y-auto"
			className="xl:max-h-[calc(100vh-12rem)] xl:min-h-[34rem]"
			emptyMessage="No companies found."
			getItemKey={(company) => company.id}
			getSearchText={(company) =>
				`${company.name} ${company.code} ${company.status}`
			}
			itemLabel="companies"
			items={companies}
			itemsClassName="grid-flow-col auto-cols-[minmax(16rem,1fr)] xl:grid-flow-row xl:auto-cols-auto"
			onSelectItem={(company) =>
				router.push(
					getMasterSubscriberManagementSectionHref(
						recordId,
						CompanyInformationSectionKey,
						company.id,
					),
					{ scroll: false },
				)
			}
			renderCard={(company, index, isSelected) => (
				<Link
					key={company.id}
					scroll={false}
					href={getMasterSubscriberManagementSectionHref(
						recordId,
						CompanyInformationSectionKey,
						company.id,
					)}
					className={joinClasses(
						"flex items-center gap-3 rounded-lg border p-3 transition",
						isSelected
							? "border-[var(--skyblue)] bg-skyblue/10"
							: "border-darknavy/10 bg-white hover:bg-skyblue/10",
					)}
				>
					<MasterSubscriberIcon
						tone={tones[index % tones.length] ?? "blue"}
						className="h-11 w-11"
					/>
					<span className="min-w-0 flex-1">
						<span className="block truncate text-sm font-bold text-darknavy">
							{company.name}
						</span>
						<span className="mt-1 block text-xs font-semibold text-darknavy/65">
							{company.branchCount} Branches
							<span className="px-1.5 text-darknavy/35">.</span>
							{company.userCount} Users
						</span>
					</span>
					{isSelected ? (
						<span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--skyblue)] text-white">
							<Check className="h-3.5 w-3.5" aria-hidden="true" />
						</span>
					) : null}
				</Link>
			)}
			searchPlaceholder="Search company name..."
			selectedItemKey={selectedCompanyId}
			title="Companies"
		/>
	);
}

function CompanyPanelHeader({
	company,
	isEditingCompanyInformation,
	onStatusChange,
	recordId,
	section,
}: {
	company: MasterSubscriberManagementCompanyRecord;
	isEditingCompanyInformation: boolean;
	onStatusChange: (status: MasterSubscriberManagementCompanyStatus) => void;
	recordId: string;
	section: MasterSubscriberManagementCompanySection;
}) {
	const companyInformationHref = getMasterSubscriberManagementSectionHref(
		recordId,
		CompanyInformationSectionKey,
		company.id,
	);
	const buttonLabel =
		isEditingCompanyInformation
			? "Cancel"
			: section === CompanyInformationSectionKey
				? "Edit Company"
				: section === "subscription-and-plan"
					? "Edit Subscription"
					: "View Company";
	const buttonHref = isEditingCompanyInformation
		? companyInformationHref
		: section === CompanyInformationSectionKey
			? getMasterSubscriberManagementCompanyInformationEditHref(
				recordId,
				company.id,
			)
			: companyInformationHref;
	const nextStatus = company.status === "Active" ? "Inactive" : "Active";
	const statusActionLabel =
		nextStatus === "Active" ? "Activate company" : "Deactivate company";

	return (
		<div className="flex flex-col gap-4 border-b border-darknavy/10 p-4 lg:flex-row lg:items-center lg:justify-between xl:p-5">
			<div className="flex min-w-0 items-start gap-3 sm:items-center sm:gap-4">
				<MasterSubscriberIcon tone="blue" className="h-12 w-12 sm:h-16 sm:w-16" />
				<div className="min-w-0">
					<div className="flex flex-wrap items-center gap-3">
						<h2 className="min-w-0 break-words text-xl font-semibold text-darknavy sm:text-2xl">
							{company.name}
						</h2>
						<MasterCompanyStatusBadge status={company.status} />
					</div>
					<div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-semibold text-darknavy/65">
						<span>Company ID: {company.code}</span>
						<span>TIN: {company.tin}</span>
						<span className="min-w-0 break-words">
							Address: {company.addressLines[0]?.replace(",", "")}
						</span>
					</div>
				</div>
			</div>
			<div className="flex items-center gap-2">
				{isEditingCompanyInformation ? null : (
					<ModuleTooltip
						align="end"
						description={`Set ${company.name} as ${nextStatus.toLowerCase()}.`}
						title={statusActionLabel}
					>
						<button
							type="button"
							aria-label={statusActionLabel}
							onClick={() => onStatusChange(nextStatus)}
							className={joinClasses(
								"inline-flex h-11 w-11 items-center justify-center rounded-lg border bg-white shadow-sm shadow-darknavy/5 transition focus-visible:outline-none focus-visible:ring-4",
								nextStatus === "Active"
									? "border-emerald-500/20 text-emerald-700 hover:bg-emerald-500/10 focus-visible:ring-emerald-500/15"
									: "border-coralpink/20 text-coralpink hover:bg-coralpink/10 focus-visible:ring-coralpink/15",
							)}
						>
							{nextStatus === "Active" ? (
								<CheckCircle2 className="h-4 w-4" aria-hidden="true" />
							) : (
								<CircleOff className="h-4 w-4" aria-hidden="true" />
							)}
						</button>
					</ModuleTooltip>
				)}
				<ModuleTooltip
					align="end"
					description={getCompanyHeaderActionDescription(buttonLabel)}
					title={buttonLabel}
				>
					<Link
						href={buttonHref}
						aria-label={buttonLabel}
						className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-darknavy/10 bg-white text-[var(--skyblue)] shadow-sm shadow-darknavy/5 transition hover:bg-skyblue/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-skyblue/15"
					>
						{buttonLabel === "Cancel" ? (
							<X className="h-4 w-4" aria-hidden="true" />
						) : buttonLabel === "View Company" ? (
							<ExternalLink className="h-4 w-4" aria-hidden="true" />
						) : (
							<Edit3 className="h-4 w-4" aria-hidden="true" />
						)}
					</Link>
				</ModuleTooltip>
				{isEditingCompanyInformation ? (
					<button
						type="submit"
						form={getCompanyInformationEditFormId(company.id)}
						className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-[var(--skyblue)] bg-[var(--skyblue)] px-4 text-sm font-semibold text-white shadow-sm shadow-[rgb(var(--skyblue-rgb)/0.18)] transition hover:opacity-90"
					>
						<Save className="h-4 w-4" aria-hidden="true" />
						Save Changes
					</button>
				) : null}
			</div>
		</div>
	);
}

function getCompanyHeaderActionDescription(label: string) {
	switch (label) {
		case "Cancel":
			return "Return to company information without saving changes.";
		case "Edit Company":
			return "Update the selected company's information.";
		case "Edit Subscription":
			return "Open the selected company's subscription information.";
		default:
			return "Open the selected company's information.";
	}
}
