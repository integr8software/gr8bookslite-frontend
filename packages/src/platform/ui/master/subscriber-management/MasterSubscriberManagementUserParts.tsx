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
	getCoreRowModel,
	getPaginationRowModel,
	getSortedRowModel,
	useReactTable,
	type ColumnDef,
	type PaginationState,
	type SortingState,
} from "@tanstack/react-table";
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
import {
	ModuleTableActionButton,
	ModuleTableActionLink,
	ModuleTableActions,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";
import {
	ModuleTableFilterSelect,
	ModuleTableResetButton,
	ModuleTableSearch,
	ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import { ModuleActionMenu } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";
import { ModuleDrawer } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

import { MasterSubscriberUserPaginationStorageKey, MasterSubscriberUserTableColumns } from "./MasterSubscriberManagementCompanyPage";
import { SubscriberBranchControlClassName } from "./MasterSubscriberManagementBranchParts";
import { CompactMetric, createActionColumn, createUserColumn } from "./MasterSubscriberManagementUiParts";
import { createFilterOptions, createCompanyBranchRows, getStatusPercent } from "./MasterSubscriberManagementDataParts";

const AllFilterValue = "All" as const;

export function UsersSection({
	company,
	recordId,
	userDrawerMode,
	userId,
}: {
	company: MasterSubscriberManagementCompanyRecord;
	recordId: string;
	userDrawerMode?: "add" | "edit" | "view";
	userId?: string;
}) {
	const [query, setQueryState] = useState("");
	const [statusFilter, setStatusFilterState] = useState<
		MasterSubscriberManagementUserStatus | typeof AllFilterValue
	>(AllFilterValue);
	const [branchFilter, setBranchFilterState] = useState<string>(AllFilterValue);
	const [userStatusOverrides, setUserStatusOverrides] = useState<
		Record<string, MasterSubscriberManagementUserStatus>
	>({});
	const [pagination, setPagination] = useState<PaginationState>({
		pageIndex: 0,
		pageSize: 5,
	});
	const [sorting, setSorting] = useState<SortingState>([
		{ id: "name", desc: false },
	]);
	const users = useMemo(
		() =>
			createMasterSubscriberManagementCompanyUsers(company).map((user) => ({
				...user,
				status: userStatusOverrides[user.id] ?? user.status,
			})),
		[company, userStatusOverrides],
	);
	const branchOptions = useMemo(
		() =>
			Array.from(new Set(users.flatMap((user) => user.branchAccess))).sort(),
		[users],
	);
	const activeUsers = users.filter((user) => user.status === "Active").length;
	const inactiveUsers = users.filter((user) => user.status === "Inactive").length;
	const invitedUsers = users.filter((user) => user.status === "Invited").length;
	const filteredUsers = useMemo(() => {
		const normalizedQuery = query.trim().toLowerCase();

		return users.filter((user) => {
			const searchable = [
				user.name,
				user.email,
				user.phone,
				user.status,
				user.branchAccess.join(" "),
			]
				.join(" ")
				.toLowerCase();
			const matchesSearch =
				!normalizedQuery || searchable.includes(normalizedQuery);
			const matchesStatus =
				statusFilter === AllFilterValue || user.status === statusFilter;
			const matchesBranch =
				branchFilter === AllFilterValue || user.branchAccess.includes(branchFilter);

			return matchesSearch && matchesStatus && matchesBranch;
		});
	}, [branchFilter, query, statusFilter, users]);
	const columns = useMemo<ColumnDef<MasterSubscriberManagementUserRecord>[]>(
		() =>
			MasterSubscriberUserTableColumns.map((column) => {
				if (!("key" in column)) {
					return createActionColumn(column.label, column.className);
				}

				return createUserColumn(column.key, column.label, column.className);
			}),
		[],
	);
	// eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns table state handlers.
	const table = useReactTable({
		data: filteredUsers,
		columns,
		state: {
			pagination,
			sorting,
		},
		onPaginationChange: setPagination,
		onSortingChange: setSorting,
		getCoreRowModel: getCoreRowModel(),
		getPaginationRowModel: getPaginationRowModel(),
		getSortedRowModel: getSortedRowModel(),
	});
	const selectedUser = userId
		? users.find((user) => user.id === userId)
		: undefined;
	const availableBranches = useMemo(
		() => createCompanyBranchRows(company),
		[company],
	);

	function resetFilters() {
		setQueryState("");
		setStatusFilterState(AllFilterValue);
		setBranchFilterState(AllFilterValue);
		table.setPageIndex(0);
	}

	function updateQuery(value: string) {
		setQueryState(value);
		table.setPageIndex(0);
	}

	function updateStatusFilter(
		status: MasterSubscriberManagementUserStatus | typeof AllFilterValue,
	) {
		setStatusFilterState(status);
		table.setPageIndex(0);
	}

	function updateBranchFilter(branch: string) {
		setBranchFilterState(branch);
		table.setPageIndex(0);
	}

	function sendInvitation(user: MasterSubscriberManagementUserRecord) {
		setUserStatusOverrides((current) => ({
			...current,
			[user.id]: "Invited",
		}));
	}

	function toggleUserStatus(user: MasterSubscriberManagementUserRecord) {
		setUserStatusOverrides((current) => ({
			...current,
			[user.id]: user.status === "Active" ? "Inactive" : "Active",
		}));
	}

	return (
		<div className="grid gap-4">
			<div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
				<CompactMetric icon={Users} label="Total Users" value={String(users.length)} tone="purple" />
				<CompactMetric icon={Users} label="Active Users" value={String(activeUsers)} helper={getStatusPercent(activeUsers, users.length)} tone="emerald" />
				<CompactMetric icon={Users} label="Inactive Users" value={String(inactiveUsers)} helper={getStatusPercent(inactiveUsers, users.length)} tone="orange" />
				<CompactMetric icon={Mail} label="Invited Users" value={String(invitedUsers)} helper={getStatusPercent(invitedUsers, users.length)} tone="blue" />
			</div>
			<div className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm shadow-darknavy/5">
				<ModuleTable
					emptyDescription="Try a different name, email, status, or branch."
					emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
					emptyTitle="No users found"
					minWidthClassName="min-w-[72rem]"
					paginationLabel="users"
					paginationStorageKey={MasterSubscriberUserPaginationStorageKey}
					table={table}
					toolbar={
						<ModuleTableToolbar className="rounded-none border-x-0 border-t-0 shadow-none md:grid-cols-[minmax(22rem,1.5fr)_minmax(10rem,0.8fr)_minmax(12rem,0.8fr)_auto_auto]">
							<ModuleTableSearch
								label="Search users"
								onChange={updateQuery}
								placeholder="Search by name, email or phone..."
								value={query}
							/>
							<ModuleTableFilterSelect
								label="Status"
								onChange={(value) =>
									updateStatusFilter(
										value as MasterSubscriberManagementUserStatus | typeof AllFilterValue,
									)
								}
								options={createFilterOptions(
									MasterSubscriberManagementUserStatusOptions,
								)}
								value={statusFilter}
							/>
							<ModuleTableFilterSelect
								label="Branch Access"
								onChange={updateBranchFilter}
								options={createFilterOptions(branchOptions)}
								value={branchFilter}
							/>
							<ModuleTableResetButton onClick={resetFilters}>
								Reset
							</ModuleTableResetButton>
							<Link
								href={getMasterSubscriberManagementUserAddHref(
									recordId,
									company.id,
								)}
								className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-[var(--skyblue)] bg-[var(--skyblue)] px-4 text-sm font-semibold text-white shadow-sm shadow-[rgb(var(--skyblue-rgb)/0.18)] transition hover:opacity-90"
							>
								<Plus className="h-4 w-4" aria-hidden="true" />
								Add User
							</Link>
						</ModuleTableToolbar>
					}
					variant="embedded"
					renderRow={({ id, original }) => (
						<UserTableRow
							key={id}
							onSendInvitation={sendInvitation}
							onToggleStatus={toggleUserStatus}
							user={original}
							editHref={getMasterSubscriberManagementUserEditHref(
								recordId,
								company.id,
								original.id,
							)}
							viewHref={getMasterSubscriberManagementUserViewHref(
								recordId,
								company.id,
								original.id,
							)}
						/>
					)}
				/>
			</div>
			<MasterSubscriberUserDrawer
				key={`${userDrawerMode ?? "closed"}-${userId ?? "add"}`}
				availableBranches={availableBranches}
				company={company}
				isOpen={Boolean(userDrawerMode)}
				mode={userDrawerMode ?? "add"}
				recordId={recordId}
				user={selectedUser}
			/>
		</div>
	);
}

export function UserTableRow({
	editHref,
	onSendInvitation,
	onToggleStatus,
	user,
	viewHref,
}: {
	editHref: string;
	onSendInvitation: (user: MasterSubscriberManagementUserRecord) => void;
	onToggleStatus: (user: MasterSubscriberManagementUserRecord) => void;
	user: MasterSubscriberManagementUserRecord;
	viewHref: string;
}) {
	return (
		<tr className="module-table-row">
			<td>
				<div className="flex items-center gap-3">
					<MasterSubscriberInitialsAvatar
						initials={user.initials}
						tone={user.avatarTone}
					/>
					<span>
						<span className="block font-bold text-darknavy">
							{user.name}
						</span>
						<span className="mt-1 block text-xs font-semibold text-darknavy/60">
							{user.phone}
						</span>
					</span>
				</div>
			</td>
			<td className="font-medium text-darknavy/72">{user.email}</td>
			<td>
				<div className="flex flex-wrap gap-1.5">
					{user.branchAccess.map((branch) => (
						<span
							key={branch}
							className="rounded-md bg-skyblue/12 px-2 py-1 text-xs font-bold text-blue-700"
						>
							{branch}
						</span>
					))}
				</div>
			</td>
			<td>
				<MasterUserStatusBadge status={user.status} />
			</td>
			<td className="font-semibold text-darknavy/72">
				<span className="block">{user.lastActiveDate}</span>
				<span className="block">{user.lastActiveTime}</span>
			</td>
			<td className="font-semibold text-darknavy/72">{user.addedOn}</td>
			<td>
				<UserRecordActions
					editHref={editHref}
					onSendInvitation={() => onSendInvitation(user)}
					onToggleStatus={() => onToggleStatus(user)}
					user={user}
					viewHref={viewHref}
				/>
			</td>
		</tr>
	);
}

export function UserRecordActions({
	editHref,
	onSendInvitation,
	onToggleStatus,
	user,
	viewHref,
}: {
	editHref: string;
	onSendInvitation: () => void;
	onToggleStatus: () => void;
	user: MasterSubscriberManagementUserRecord;
	viewHref: string;
}) {
	const isActive = user.status === "Active";
	const ToggleIcon = isActive ? ToggleLeft : ToggleRight;
	const nextStatus = isActive ? "Inactive" : "Active";

	return (
		<ModuleTableActions className="justify-center">
			<ModuleTableActionLink
				variant="view"
				href={viewHref}
				label={`View ${user.name}`}
			/>
			<ModuleTableActionLink
				variant="edit"
				href={editHref}
				label={`Edit ${user.name}`}
			/>
			<ModuleActionMenu
				icon={MoreVertical}
				label={`Open user options for ${user.name}`}
				items={[
					{
						icon: Send,
						label: "Send invitation",
						onSelect: onSendInvitation,
						type: "button",
					},
					{
						icon: ToggleIcon,
						label: `Set as ${nextStatus}`,
						onSelect: onToggleStatus,
						tone: isActive ? "danger" : "default",
						type: "button",
					},
				]}
			/>
		</ModuleTableActions>
	);
}

export type MasterSubscriberUserDrawerFormValues = {
	branchAccess: string[];
	email: string;
	name: string;
	phone: string;
	status: MasterSubscriberManagementUserStatus;
};

export function MasterSubscriberUserDrawer({
	availableBranches,
	company,
	isOpen,
	mode,
	recordId,
	user,
}: {
	availableBranches: MasterSubscriberManagementBranchRecord[];
	company: MasterSubscriberManagementCompanyRecord;
	isOpen: boolean;
	mode: "add" | "edit" | "view";
	recordId: string;
	user?: MasterSubscriberManagementUserRecord;
}) {
	const router = useRouter();
	const backHref = getMasterSubscriberManagementSectionHref(
		recordId,
		"users",
		company.id,
	);
	const formId = `master-subscriber-${company.id}-user-${mode}-form`;
	const isReadonly = mode === "view";
	const isMissingUser = (mode === "edit" || mode === "view") && !user;
	const [values, setValues] = useState<MasterSubscriberUserDrawerFormValues>(
		() => createMasterSubscriberUserDrawerValues(user, availableBranches),
	);
	const drawerTitle =
		mode === "add"
			? "Add User"
			: user
				? `${mode === "edit" ? "Edit" : "View"} ${user.name}`
				: mode === "edit"
					? "Edit User"
					: "View User";

	function closeDrawer() {
		router.push(backHref);
	}

	function updateField<Key extends keyof MasterSubscriberUserDrawerFormValues>(
		field: Key,
		value: MasterSubscriberUserDrawerFormValues[Key],
	) {
		setValues((current) => ({
			...current,
			[field]: value,
		}));
	}

	function toggleBranchAccess(branchName: string) {
		if (isReadonly) {
			return;
		}

		setValues((current) => {
			const nextBranchAccess = current.branchAccess.includes(branchName)
				? current.branchAccess.filter((branch) => branch !== branchName)
				: [...current.branchAccess, branchName];

			return {
				...current,
				branchAccess: nextBranchAccess,
			};
		});
	}

	function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		closeDrawer();
	}

	return (
		<ModuleDrawer
			description={`${company.name} / ${mode === "add"
				? "Create a user record"
				: mode === "edit"
					? "Update user access"
					: "Review user access"
				}`}
			eyebrow="Subscriber user management"
			footer={
				<div className="flex flex-col justify-end gap-2 sm:flex-row">
					<button
						type="button"
						onClick={closeDrawer}
						className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-darknavy/10 bg-white px-4 text-sm font-bold text-darknavy/70 shadow-sm shadow-darknavy/5 transition hover:bg-skyblue/10"
					>
						<X className="h-4 w-4" aria-hidden="true" />
						{isReadonly ? "Close" : "Cancel"}
					</button>
					{isReadonly && user ? (
						<Link
							href={getMasterSubscriberManagementUserEditHref(
								recordId,
								company.id,
								user.id,
							)}
							className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-[var(--skyblue)] bg-[var(--skyblue)] px-4 text-sm font-bold text-white shadow-sm shadow-[rgb(var(--skyblue-rgb)/0.18)] transition hover:opacity-90"
						>
							<Edit3 className="h-4 w-4" aria-hidden="true" />
							Edit User
						</Link>
					) : (
						<button
							type="submit"
							form={formId}
							disabled={isMissingUser}
							className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-[var(--skyblue)] bg-[var(--skyblue)] px-4 text-sm font-bold text-white shadow-sm shadow-[rgb(var(--skyblue-rgb)/0.18)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
						>
							<Save className="h-4 w-4" aria-hidden="true" />
							{mode === "edit" ? "Save Changes" : "Save User"}
						</button>
					)}
				</div>
			}
			isOpen={isOpen}
			maxWidthClassName="max-w-3xl"
			onClose={closeDrawer}
			title={drawerTitle}
		>
			{isMissingUser ? (
				<div className="p-6">
					<div className="rounded-lg border border-dashed border-darknavy/15 bg-offwhite/60 p-5 text-sm font-semibold text-darknavy/60">
						The selected user is not available for this company.
					</div>
				</div>
			) : (
				<form
					id={formId}
					onSubmit={handleSubmit}
					className="grid gap-6 p-6"
				>
					<SubscriberUserFormSection title="User">
						<SubscriberUserTextField
							isReadonly={isReadonly}
							label="Full Name"
							value={values.name}
							onChange={(value) => updateField("name", value)}
						/>
						<SubscriberUserTextField
							isReadonly={isReadonly}
							label="Email"
							type="email"
							value={values.email}
							onChange={(value) => updateField("email", value)}
						/>
						<SubscriberUserTextField
							isReadonly={isReadonly}
							label="Phone"
							type="tel"
							value={values.phone}
							onChange={(value) => updateField("phone", value)}
						/>
						<SubscriberUserSelectField
							isReadonly={isReadonly}
							label="Status"
							options={MasterSubscriberManagementUserStatusOptions}
							value={values.status}
							onChange={(value) =>
								updateField(
									"status",
									value as MasterSubscriberManagementUserStatus,
								)
							}
						/>
					</SubscriberUserFormSection>
					<SubscriberUserFormSection title="Branch Access">
						<div className="grid gap-2 md:col-span-2 xl:col-span-3">
							{availableBranches.map((branch) => (
								<label
									key={branch.id}
									className="flex min-h-11 items-center gap-3 rounded-lg border border-darknavy/10 bg-white px-3 text-sm font-semibold text-darknavy/70 shadow-sm"
								>
									<input
										type="checkbox"
										checked={values.branchAccess.includes(branch.name)}
										disabled={isReadonly}
										onChange={() => toggleBranchAccess(branch.name)}
										className="h-4 w-4 rounded border-darknavy/20 text-skyblue focus:ring-skyblue/20"
									/>
									<span className="min-w-0 flex-1">
										<span className="block truncate">{branch.name}</span>
										<span className="mt-0.5 block text-xs font-semibold text-darknavy/45">
											{branch.type}
										</span>
									</span>
								</label>
							))}
						</div>
					</SubscriberUserFormSection>
				</form>
			)}
		</ModuleDrawer>
	);
}

export function SubscriberUserFormSection({
	children,
	title,
}: {
	children: ReactNode;
	title: string;
}) {
	return (
		<section className="grid gap-4 border-b border-darknavy/10 pb-6 last:border-b-0 last:pb-0">
			<h2 className="text-sm font-semibold uppercase text-darknavy/45">
				{title}
			</h2>
			<div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
				{children}
			</div>
		</section>
	);
}

export function SubscriberUserTextField({
	isReadonly,
	label,
	type = "text",
	value,
	onChange,
}: {
	isReadonly: boolean;
	label: string;
	type?: InputHTMLAttributes<HTMLInputElement>["type"];
	value: string;
	onChange: (value: string) => void;
}) {
	return (
		<label className="grid gap-2">
			<span className="text-sm font-semibold text-darknavy/62">
				{label}
			</span>
			<input
				disabled={isReadonly}
				type={type}
				value={value}
				onChange={(event) => onChange(event.target.value)}
				className={SubscriberBranchControlClassName}
			/>
		</label>
	);
}

export function SubscriberUserSelectField({
	isReadonly,
	label,
	options,
	value,
	onChange,
}: {
	isReadonly: boolean;
	label: string;
	options: readonly string[];
	value: string;
	onChange: (value: string) => void;
}) {
	return (
		<label className="grid gap-2">
			<span className="text-sm font-semibold text-darknavy/62">
				{label}
			</span>
			<select
				disabled={isReadonly}
				value={value}
				onChange={(event) => onChange(event.target.value)}
				className={joinClasses(
					SubscriberBranchControlClassName,
					"app-select-control",
				)}
			>
				{options.map((option) => (
					<option key={option} value={option}>
						{option}
					</option>
				))}
			</select>
		</label>
	);
}

export function createMasterSubscriberUserDrawerValues(
	user: MasterSubscriberManagementUserRecord | undefined,
	availableBranches: MasterSubscriberManagementBranchRecord[],
): MasterSubscriberUserDrawerFormValues {
	if (user) {
		return {
			branchAccess: user.branchAccess,
			email: user.email,
			name: user.name,
			phone: user.phone,
			status: user.status,
		};
	}

	return {
		branchAccess: availableBranches[0]?.name ? [availableBranches[0].name] : [],
		email: "",
		name: "",
		phone: "",
		status: "Invited",
	};
}

