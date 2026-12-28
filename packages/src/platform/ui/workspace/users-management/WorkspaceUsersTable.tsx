import { useMemo, useState, type ReactNode } from "react";
import {
	type ColumnOrderState,
	getCoreRowModel,
	getPaginationRowModel,
	getSortedRowModel,
	useReactTable,
	type ColumnDef,
	type PaginationState,
	type SortingState,
	type VisibilityState,
} from "@tanstack/react-table";
import { ChevronDown, GitBranch, Search, Send } from "lucide-react";
import {
	WorkspaceUserStatusOptions,
	WorkspaceUsersManagementHref,
} from "@gr8books/frontend/platform/constants/workspace/WorkspaceCompanyConstants";
import type {
	WorkspaceCompanyBranchRecord,
	WorkspaceCompanyRecord,
	WorkspaceCompanyUserRecord,
	WorkspaceUserStatus,
} from "@gr8books/frontend/platform/types/workspace/WorkspaceCompanyTypes";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import {
	ModuleTableActionButton,
	ModuleTableActionLink,
	ModuleTableActions,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";
import {
	ModuleTableColumnVisibilityButton,
	ModuleTableExportButton,
	type ModuleTableExportColumn,
	ModuleTableFilterSelect,
	ModuleTableResetButton,
	ModuleTableSearch,
	ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import {
	WorkspaceManagementStatusBadge,
	WorkspaceManagementUserAvatar,
} from "@gr8books/frontend/platform/ui/workspace/WorkspaceManagementBadges";

type WorkspaceUsersTableRecord = WorkspaceCompanyUserRecord & {
	accessItems: WorkspaceUsersAccessItem[];
	accessSummary: string;
	branchNames: string;
	companyNames: string;
	satelliteNames: string;
	userType: typeof RegularUserType;
};

type WorkspaceUsersAccessItem = {
	name: string;
	type: "Branch" | "Head Office" | "Satellite";
};

type WorkspaceUsersTableColumnKey = keyof Pick<
	WorkspaceUsersTableRecord,
	| "name"
	| "email"
	| "companyNames"
	| "accessSummary"
	| "status"
	| "lastLogin"
	| "createdAt"
>;

const WorkspaceUsersTablePaginationStorageKey = "workspace-users";
const AllFilterValue = "All";
const RegularUserType = "Regular";

const WorkspaceUsersTableColumns = [
	{ key: "name", label: "User", className: "w-[18rem]" },
	{ key: "email", label: "Email", className: "w-[20rem]" },
	{ key: "companyNames", label: "Company", className: "w-[18rem]" },
	{ key: "accessSummary", label: "Branches / Satellites", className: "w-[28rem]" },
	{ key: "status", label: "Status", className: "w-[9rem]" },
	{ key: "lastLogin", label: "Last Login", className: "w-[13rem]" },
	{ key: "createdAt", label: "Created", className: "w-[11rem]" },
	{ label: "Actions", className: "w-[13rem] text-center" },
] as const satisfies readonly (
	| {
			key: WorkspaceUsersTableColumnKey;
			label: string;
			className: string;
	  }
	| { label: string; className: string }
)[];
const DefaultColumnOrder = WorkspaceUsersTableColumns.map((column) =>
	"key" in column ? column.key : "actions",
);
const DefaultColumnVisibility: VisibilityState = {};
const DefaultSorting: SortingState = [{ id: "name", desc: false }];

export function WorkspaceUsersTable({
	companies,
	isLoading,
	lastSyncedAt,
	isResendingInvitation,
	onCancelInvitation,
	onEdit,
	onResendInvitation,
	users,
}: {
	companies: WorkspaceCompanyRecord[];
	isLoading: boolean;
	lastSyncedAt?: number | string | Date | null;
	isResendingInvitation: boolean;
	onCancelInvitation: (userId: string) => Promise<unknown>;
	onEdit: (user: WorkspaceCompanyUserRecord) => void;
	onResendInvitation: (userId: string) => Promise<unknown>;
	users: WorkspaceCompanyUserRecord[];
}) {
	const userList = useWorkspaceUsersTable(users, companies);
	const [pendingCancelUser, setPendingCancelUser] =
		useState<WorkspaceCompanyUserRecord | null>(null);
	const tableMinWidthClassName = getTableMinWidthClassName(
		userList.table.getVisibleLeafColumns().length,
	);

	return (
		<div
			data-spotlight-id="workspace-users-table"
			className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm"
		>
			<ModuleTable
				variant="embedded"
				emptyDescription="Try adjusting your search or filters."
				emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
				emptyTitle="No workspace users found"
				isLoading={isLoading}
				lastSyncedAt={lastSyncedAt}
				minWidthClassName={`${tableMinWidthClassName} table-fixed`}
				paginationStorageKey={WorkspaceUsersTablePaginationStorageKey}
				table={userList.table}
				tableTitle="Workspace users"
				toolbar={
					<WorkspaceUsersTableFilters
						allRows={userList.records}
						branchFilter={userList.branchFilter}
						branchOptions={userList.branchOptions}
						companyFilter={userList.companyFilter}
						companyOptions={userList.companyOptions}
						filteredRows={userList.filteredRecords}
						hasActiveFilters={userList.hasActiveFilters}
						query={userList.query}
						statusFilter={userList.statusFilter}
						statusOptions={userList.statusOptions}
						table={userList.table}
						userTypeFilter={userList.userTypeFilter}
						onBranchFilterChange={userList.setBranchFilter}
						onCompanyFilterChange={userList.setCompanyFilter}
						onQueryChange={userList.setQuery}
						onResetFilters={userList.resetFilters}
						onStatusFilterChange={userList.setStatusFilter}
						onUserTypeFilterChange={userList.setUserTypeFilter}
					/>
				}
				renderRow={({ id, original, getVisibleCells }) => (
					<WorkspaceUsersTableRow
						key={id}
						isResendingInvitation={isResendingInvitation}
						onCancelInvitation={setPendingCancelUser}
						onEdit={onEdit}
						onResendInvitation={onResendInvitation}
						user={original}
						visibleColumnIds={getVisibleCells().map((cell) => cell.column.id)}
					/>
				)}
			/>
			<AppDialog
				isOpen={Boolean(pendingCancelUser)}
				isPending={isResendingInvitation}
				title="Cancel invitation?"
				description={`This will withdraw the pending invitation for ${
					pendingCancelUser?.email ?? "this user"
				}. Cancelling is free, but a user fee that was already paid isn't refunded automatically.`}
				confirmationPhrase="cancel invite"
				confirmLabel="Cancel Invite"
				pendingLabel="Cancelling..."
				cancelLabel="Keep Invite"
				tone="danger"
				onCancel={() => setPendingCancelUser(null)}
				onConfirm={() => {
					if (!pendingCancelUser) {
						return;
					}

					void onCancelInvitation(pendingCancelUser.id).finally(() =>
						setPendingCancelUser(null),
					);
				}}
			/>
		</div>
	);
}

function useWorkspaceUsersTable(
	users: WorkspaceCompanyUserRecord[],
	companies: WorkspaceCompanyRecord[],
) {
	const [pagination, setPagination] = useState<PaginationState>({
		pageIndex: 0,
		pageSize: 5,
	});
	const [query, setQueryState] = useState("");
	const [statusFilter, setStatusFilterState] = useState<
		WorkspaceUserStatus | typeof AllFilterValue
	>(AllFilterValue);
	const [companyFilter, setCompanyFilterState] = useState(AllFilterValue);
	const [branchFilter, setBranchFilterState] = useState(AllFilterValue);
	const [userTypeFilter, setUserTypeFilterState] = useState<
		typeof RegularUserType | typeof AllFilterValue
	>(AllFilterValue);
	const [sorting, setSorting] = useState<SortingState>([
		...DefaultSorting,
	]);
	const [columnOrder, setColumnOrder] =
		useState<ColumnOrderState>(DefaultColumnOrder);
	const [columnVisibility, setColumnVisibility] =
		useState<VisibilityState>(DefaultColumnVisibility);
	const tableRecords = useMemo(
		() => createWorkspaceUsersTableRecords(users, companies),
		[companies, users],
	);
	const filteredUsers = useMemo(
		() =>
			tableRecords.filter((user) => {
				const searchable = [
					user.name,
					user.email,
					user.contactNumber,
					user.companyNames,
					user.branchNames,
					user.satelliteNames,
					user.status,
					user.lastLogin,
					user.createdAt,
				]
					.filter(Boolean)
					.join(" ")
					.toLowerCase();
				const matchesCompany =
					companyFilter === AllFilterValue ||
					user.companyAssignments.some(
						(assignment) => assignment.companyId === companyFilter,
					);
				const matchesBranch =
					branchFilter === AllFilterValue ||
					user.companyAssignments.some((assignment) =>
						assignment.branchIds.includes(branchFilter),
					);

				return (
					searchable.includes(query.toLowerCase()) &&
					(statusFilter === AllFilterValue || user.status === statusFilter) &&
					matchesCompany &&
					matchesBranch &&
					(userTypeFilter === AllFilterValue || user.userType === userTypeFilter)
				);
			}),
		[branchFilter, companyFilter, query, statusFilter, tableRecords, userTypeFilter],
	);
	const columns = useMemo<ColumnDef<WorkspaceUsersTableRecord>[]>(
		() =>
			WorkspaceUsersTableColumns.map((column) => {
				if (!("key" in column)) {
					return createActionColumn(column.label, column.className);
				}

				return createColumn(column.key, column.label, column.className);
			}),
		[],
	);

	// eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns table state handlers.
	const table = useReactTable({
		data: filteredUsers,
		columns,
		initialState: {
			columnOrder: DefaultColumnOrder,
			columnVisibility: DefaultColumnVisibility,
			sorting: DefaultSorting,
		},
		state: {
			columnOrder,
			columnVisibility,
			pagination,
			sorting,
		},
		onColumnOrderChange: setColumnOrder,
		onColumnVisibilityChange: setColumnVisibility,
		onPaginationChange: setPagination,
		onSortingChange: setSorting,
		getCoreRowModel: getCoreRowModel(),
		getPaginationRowModel: getPaginationRowModel(),
		getSortedRowModel: getSortedRowModel(),
	});

	function resetFilters() {
		setQueryState("");
		setStatusFilterState(AllFilterValue);
		setCompanyFilterState(AllFilterValue);
		setBranchFilterState(AllFilterValue);
		setUserTypeFilterState(AllFilterValue);
		table.setPageIndex(0);
	}

	function setQuery(value: string) {
		setQueryState(value);
		table.setPageIndex(0);
	}

	function setStatusFilter(value: WorkspaceUserStatus | typeof AllFilterValue) {
		setStatusFilterState(value);
		table.setPageIndex(0);
	}

	function setCompanyFilter(value: string) {
		setCompanyFilterState(value);
		table.setPageIndex(0);
	}

	function setBranchFilter(value: string) {
		setBranchFilterState(value);
		table.setPageIndex(0);
	}

	function setUserTypeFilter(value: typeof RegularUserType | typeof AllFilterValue) {
		setUserTypeFilterState(value);
		table.setPageIndex(0);
	}

	return {
		branchFilter,
		branchOptions: getBranchFilterOptions(companies),
		companyFilter,
		companyOptions: getCompanyFilterOptions(companies),
		filteredRecords: filteredUsers,
		hasActiveFilters:
			query.trim().length > 0 ||
			statusFilter !== AllFilterValue ||
			companyFilter !== AllFilterValue ||
			branchFilter !== AllFilterValue ||
			userTypeFilter !== AllFilterValue,
		query,
		records: tableRecords,
		resetFilters,
		setBranchFilter,
		setCompanyFilter,
		setQuery,
		setStatusFilter,
		setUserTypeFilter,
		statusFilter,
		statusOptions: WorkspaceUserStatusOptions,
		table,
		userTypeFilter,
	};
}

function WorkspaceUsersTableFilters({
	allRows,
	branchFilter,
	branchOptions,
	companyFilter,
	companyOptions,
	filteredRows,
	hasActiveFilters,
	query,
	statusFilter,
	statusOptions,
	table,
	userTypeFilter,
	onBranchFilterChange,
	onCompanyFilterChange,
	onQueryChange,
	onResetFilters,
	onStatusFilterChange,
	onUserTypeFilterChange,
}: {
	allRows: WorkspaceUsersTableRecord[];
	branchFilter: string;
	branchOptions: readonly { label: string; value: string }[];
	companyFilter: string;
	companyOptions: readonly { label: string; value: string }[];
	filteredRows: WorkspaceUsersTableRecord[];
	hasActiveFilters: boolean;
	query: string;
	statusFilter: WorkspaceUserStatus | typeof AllFilterValue;
	statusOptions: readonly WorkspaceUserStatus[];
	table: ReturnType<typeof useWorkspaceUsersTable>["table"];
	userTypeFilter: typeof RegularUserType | typeof AllFilterValue;
	onBranchFilterChange: (value: string) => void;
	onCompanyFilterChange: (value: string) => void;
	onQueryChange: (value: string) => void;
	onResetFilters: () => void;
	onStatusFilterChange: (value: WorkspaceUserStatus | typeof AllFilterValue) => void;
	onUserTypeFilterChange: (value: typeof RegularUserType | typeof AllFilterValue) => void;
}) {
	return (
		<ModuleTableToolbar
			data-spotlight-id="workspace-users-filters"
			className="!grid-cols-1 !gap-2 rounded-none border-x-0 border-t-0 !p-3 shadow-none sm:!gap-2 sm:!p-3 md:!grid-cols-[minmax(0,1fr)_auto]"
		>
			<div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-[minmax(16rem,1.4fr)_minmax(9rem,0.8fr)_minmax(10rem,0.9fr)_minmax(11rem,0.9fr)_minmax(9rem,0.8fr)]">
				<ModuleTableSearch
					label="Search users"
					value={query}
					onChange={onQueryChange}
					placeholder="Search name, email, contact, company, or branch"
				/>
				<ModuleTableFilterSelect
					label="Company"
					options={companyOptions}
					value={companyFilter}
					onChange={onCompanyFilterChange}
				/>
				<ModuleTableFilterSelect
					label="Branch/Satellite"
					options={branchOptions}
					value={branchFilter}
					onChange={onBranchFilterChange}
				/>
				<ModuleTableFilterSelect
					label="User Type"
					options={[
						{ label: "All", value: AllFilterValue },
						{ label: RegularUserType, value: RegularUserType },
					]}
					value={userTypeFilter}
					onChange={(value) =>
						onUserTypeFilterChange(value as typeof RegularUserType | typeof AllFilterValue)
					}
				/>
				<ModuleTableFilterSelect
					label="Status"
					options={getFilterOptions(statusOptions)}
					value={statusFilter}
					onChange={(value) =>
						onStatusFilterChange(
							value as WorkspaceUserStatus | typeof AllFilterValue,
						)
					}
				/>
			</div>
			<div className="grid grid-cols-3 gap-2 md:w-[10.75rem]">
				<ModuleTableColumnVisibilityButton table={table} />
				<ModuleTableExportButton
					allRows={allRows}
					columns={WorkspaceUsersExportColumns}
					fileName="workspace-users"
					filteredRows={filteredRows}
					isFiltered={hasActiveFilters}
					table={table}
					title="Workspace Users"
				/>
				<ModuleTableResetButton className="px-2" onClick={onResetFilters}>
					Reset
				</ModuleTableResetButton>
			</div>
		</ModuleTableToolbar>
	);
}

function WorkspaceUsersTableRow({
	isResendingInvitation,
	onCancelInvitation,
	onEdit,
	onResendInvitation,
	user,
	visibleColumnIds,
}: {
	isResendingInvitation: boolean;
	onCancelInvitation: (user: WorkspaceCompanyUserRecord) => void;
	onEdit: (user: WorkspaceCompanyUserRecord) => void;
	onResendInvitation: (userId: string) => Promise<unknown>;
	user: WorkspaceUsersTableRecord;
	visibleColumnIds: string[];
}) {
	const [pendingResendUserId, setPendingResendUserId] = useState<string | null>(
		null,
	);
	const isPendingResend = pendingResendUserId === user.id;

	async function handleResendInvitation() {
		setPendingResendUserId(user.id);

		try {
			await onResendInvitation(user.id);
		} finally {
			setPendingResendUserId(null);
		}
	}

	return (
		<tr className="module-table-row">
			{visibleColumnIds.map((columnId) =>
				renderWorkspaceUsersTableCell({
					columnId,
					isPendingResend,
					isResendingInvitation,
					onCancelInvitation: () => onCancelInvitation(user),
					onEdit: () => onEdit(user),
					onResendInvitation: handleResendInvitation,
					user,
				}),
			)}
		</tr>
	);
}

function WorkspaceUsersTableCell({
	align = "left",
	children,
}: {
	align?: "center" | "left";
	children: ReactNode;
}) {
	return (
		<td
			className={`px-4 py-4 align-middle text-sm text-darknavy first:pl-5 last:pr-5 ${
				align === "center" ? "text-center" : "text-left"
			}`}
		>
			{children}
		</td>
	);
}

function renderWorkspaceUsersTableCell({
	columnId,
	isPendingResend,
	isResendingInvitation,
	onCancelInvitation,
	onEdit,
	onResendInvitation,
	user,
}: {
	columnId: string;
	isPendingResend: boolean;
	isResendingInvitation: boolean;
	onCancelInvitation: () => void;
	onEdit: () => void;
	onResendInvitation: () => void;
	user: WorkspaceUsersTableRecord;
}) {
	switch (columnId) {
		case "name":
			return (
				<td key={columnId} className="px-4 py-4">
					<div className="flex min-w-0 items-center gap-3">
						<WorkspaceManagementUserAvatar
							imageUrl={user.profileImageUrl}
							name={user.name}
						/>
						<span className="truncate text-sm font-semibold text-darknavy">
							{user.name}
						</span>
					</div>
				</td>
			);
		case "email":
			return (
				<WorkspaceUsersTableCell key={columnId}>
					{user.email}
				</WorkspaceUsersTableCell>
			);
		case "companyNames":
			return (
				<WorkspaceUsersTableCell key={columnId}>
					<AssignmentSummary
						emptyLabel="-"
						showAllLabel="Show all companies"
						showLessLabel="Show fewer companies"
						value={user.companyNames}
					/>
				</WorkspaceUsersTableCell>
			);
		case "accessSummary":
			return (
				<WorkspaceUsersTableCell key={columnId}>
					<WorkspaceUsersAccessSummary items={user.accessItems} />
				</WorkspaceUsersTableCell>
			);
		case "status":
			return (
				<WorkspaceUsersTableCell key={columnId}>
					<WorkspaceManagementStatusBadge status={user.status} />
				</WorkspaceUsersTableCell>
			);
		case "lastLogin":
			return (
				<WorkspaceUsersTableCell key={columnId}>
					{user.lastLogin ?? "-"}
				</WorkspaceUsersTableCell>
			);
		case "createdAt":
			return (
				<WorkspaceUsersTableCell key={columnId}>
					{user.createdAt}
				</WorkspaceUsersTableCell>
			);
		case "actions":
			return (
				<WorkspaceUsersTableCell key={columnId} align="center">
					<UserRecordActions
						isPendingResend={isPendingResend}
						isResendingInvitation={isResendingInvitation}
						onCancelInvitation={onCancelInvitation}
						onEdit={onEdit}
						onResendInvitation={onResendInvitation}
						user={user}
					/>
				</WorkspaceUsersTableCell>
			);
		default:
			return null;
	}
}

function AssignmentSummary({
	emptyLabel,
	showAllLabel,
	showLessLabel,
	value,
}: {
	emptyLabel: string;
	showAllLabel: string;
	showLessLabel: string;
	value: string;
}) {
	const [isExpanded, setIsExpanded] = useState(false);

	if (!value) {
		return <span className="text-darknavy/40">{emptyLabel}</span>;
	}

	const items = value.split(", ");
	const visibleItems = isExpanded ? items : items.slice(0, 1);
	const hiddenCount = items.length - visibleItems.length;
	const label = isExpanded ? showLessLabel : showAllLabel;

	return (
		<div className="flex min-w-0 flex-col gap-2">
			<div className="flex min-w-0 flex-wrap items-center gap-2">
				{visibleItems.map((item) => (
					<span
						key={item}
						className="max-w-[11rem] truncate rounded-md bg-darknavy/5 px-2.5 py-1 text-xs font-semibold text-darknavy/75 ring-1 ring-darknavy/8"
						title={item}
					>
						{item}
					</span>
				))}
				{hiddenCount > 0 ? (
					<span className="rounded-md bg-skyblue/15 px-2 py-1 text-xs font-semibold text-darknavy/70 ring-1 ring-skyblue/20">
						+{hiddenCount}
					</span>
				) : null}
			</div>
			{items.length > 1 ? (
				<button
					type="button"
					aria-expanded={isExpanded}
					onClick={() => setIsExpanded((current) => !current)}
					className="inline-flex w-fit items-center gap-1.5 rounded-md px-1.5 py-1 text-xs font-semibold text-skyblue transition hover:bg-skyblue/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/25"
				>
					{label}
					<ChevronDown
						className={`h-3.5 w-3.5 transition ${
							isExpanded ? "rotate-180" : ""
						}`}
						aria-hidden="true"
					/>
				</button>
			) : null}
		</div>
	);
}

function WorkspaceUsersAccessSummary({
	items,
}: {
	items: WorkspaceUsersAccessItem[];
}) {
	const [isExpanded, setIsExpanded] = useState(false);

	if (!items.length) {
		return <span className="text-darknavy/40">-</span>;
	}

	const visibleItems = isExpanded ? items : items.slice(0, 2);
	const hiddenCount = items.length - visibleItems.length;
	const label = isExpanded ? "Show fewer assignments" : "Show all assignments";

	return (
		<div className="flex min-w-0 flex-col gap-2">
			<div className="flex min-w-0 flex-wrap items-center gap-2">
				{visibleItems.map((item) => (
					<AccessChip key={`${item.type}-${item.name}`} item={item} />
				))}
				{hiddenCount > 0 ? (
					<span className="rounded-md bg-skyblue/15 px-2 py-1 text-xs font-semibold text-darknavy/70 ring-1 ring-skyblue/20">
						+{hiddenCount}
					</span>
				) : null}
			</div>
			{items.length > 2 ? (
				<button
					type="button"
					aria-expanded={isExpanded}
					onClick={() => setIsExpanded((current) => !current)}
					className="inline-flex w-fit items-center gap-1.5 rounded-md px-1.5 py-1 text-xs font-semibold text-skyblue transition hover:bg-skyblue/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/25"
				>
					<GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
					{label}
					<ChevronDown
						className={`h-3.5 w-3.5 transition ${
							isExpanded ? "rotate-180" : ""
						}`}
						aria-hidden="true"
					/>
				</button>
			) : null}
		</div>
	);
}

function AccessChip({ item }: { item: WorkspaceUsersAccessItem }) {
	const isSatellite = item.type === "Satellite";
	const isHeadOffice = item.type === "Head Office";

	return (
		<span
			className={`max-w-[12rem] truncate rounded-md px-2.5 py-1 text-xs font-semibold ring-1 ${
				isSatellite
					? "bg-[color-mix(in_srgb,var(--skyblue)_16%,var(--background))] text-[var(--foreground)] ring-[color-mix(in_srgb,var(--skyblue)_28%,transparent)]"
					: isHeadOffice
						? "bg-[color-mix(in_srgb,var(--foreground)_6%,var(--background))] text-[var(--foreground)] ring-[color-mix(in_srgb,var(--foreground)_16%,transparent)]"
					: "bg-[color-mix(in_srgb,var(--foreground)_8%,var(--background))] text-[color-mix(in_srgb,var(--foreground)_82%,transparent)] ring-[color-mix(in_srgb,var(--foreground)_12%,transparent)]"
			}`}
			title={`${item.type}: ${item.name}`}
		>
			{item.name}
			<span className="ml-1 text-[0.65rem] uppercase text-[color-mix(in_srgb,var(--foreground)_56%,transparent)]">
				{isSatellite ? "Sat" : isHeadOffice ? "HO" : "Br"}
			</span>
		</span>
	);
}

function getFilterOptions(options: readonly string[]) {
	return [
		{ label: "All", value: AllFilterValue },
		...options.map((option) => ({ label: option, value: option })),
	];
}

function getCompanyFilterOptions(companies: WorkspaceCompanyRecord[]) {
	return [
		{ label: "All", value: AllFilterValue },
		...companies.map((company) => ({ label: company.name, value: company.id })),
	];
}

function getBranchFilterOptions(companies: WorkspaceCompanyRecord[]) {
	return [
		{ label: "All", value: AllFilterValue },
		...companies.flatMap((company) =>
			(company.branches ?? [])
				.filter((branch) => !branch.isMain)
				.map((branch) => ({
					label: `${branch.name} (${branch.branchType})`,
					value: branch.id,
				})),
		),
	];
}

function createWorkspaceUsersTableRecords(
	users: WorkspaceCompanyUserRecord[],
	companies: WorkspaceCompanyRecord[],
): WorkspaceUsersTableRecord[] {
	const companyMap = new Map(companies.map((company) => [company.id, company]));
	const branchMap = new Map(
		companies.flatMap((company) =>
			(company.branches ?? []).map((branch) => [branch.id, branch] as const),
		),
	);

	return users.map((user) => {
		const assignedCompanies = user.companyAssignments
			.map((assignment) => companyMap.get(assignment.companyId))
			.filter(Boolean) as WorkspaceCompanyRecord[];
		const assignedBranches = user.companyAssignments.flatMap((assignment) =>
			resolveAssignedBranches(assignment, branchMap),
		) as WorkspaceCompanyBranchRecord[];

		return {
			...user,
			accessItems: createAccessItems(assignedBranches),
			accessSummary: formatNames(
				assignedBranches.filter((branch) => !branch.isMain),
			),
			branchNames: formatNames(
				assignedBranches.filter(
					(branch) => !branch.isMain && branch.branchType === "Branch",
				),
			),
			companyNames: formatNames(assignedCompanies),
			satelliteNames: formatNames(
				assignedBranches.filter((branch) => branch.branchType === "Satellite"),
			),
			userType: RegularUserType,
		};
	});
}

function resolveAssignedBranches(
	assignment: WorkspaceCompanyUserRecord["companyAssignments"][number],
	branchMap: Map<string, WorkspaceCompanyBranchRecord>,
) {
	if (assignment.branches?.length) {
		return assignment.branches;
	}

	return assignment.branchIds
		.map((branchId) => branchMap.get(branchId))
		.filter(Boolean);
}

function createAccessItems(
	branches: WorkspaceCompanyBranchRecord[],
): WorkspaceUsersAccessItem[] {
	const uniqueItems = new Map<string, WorkspaceUsersAccessItem>();

	branches.forEach((branch) => {
		const type = branch.isMain
			? "Head Office"
			: branch.branchType === "Satellite"
				? "Satellite"
				: "Branch";
		const key = `${type}:${branch.name}`;

		if (!uniqueItems.has(key)) {
			uniqueItems.set(key, { name: branch.name, type });
		}
	});

	return Array.from(uniqueItems.values());
}

function formatNames(records: { name: string }[]) {
	return Array.from(new Set(records.map((record) => record.name))).join(", ");
}

function getTableMinWidthClassName(visibleColumnCount: number) {
	if (visibleColumnCount >= 8) return "min-w-[102rem]";
	if (visibleColumnCount === 7) return "min-w-[90rem]";
	if (visibleColumnCount === 6) return "min-w-[78rem]";
	if (visibleColumnCount === 5) return "min-w-[64rem]";
	if (visibleColumnCount === 4) return "min-w-[52rem]";
	return "min-w-[40rem]";
}

const WorkspaceUsersExportColumns: ModuleTableExportColumn<WorkspaceUsersTableRecord>[] =
	WorkspaceUsersTableColumns.flatMap((column) =>
		"key" in column
			? [
					{
						header: column.label,
						id: column.key,
						value: column.key,
					},
				]
			: [],
	);

function UserRecordActions({
	isPendingResend,
	isResendingInvitation,
	onCancelInvitation,
	onEdit,
	onResendInvitation,
	user,
}: {
	isPendingResend: boolean;
	isResendingInvitation: boolean;
	onCancelInvitation: () => void;
	onEdit: () => void;
	onResendInvitation: () => void;
	user: WorkspaceCompanyUserRecord;
}) {
	const canResendInvitation = user.status === "Pending";

	return (
		<ModuleTableActions className="justify-center">
			{canResendInvitation ? (
				<ModuleTableActionButton
					icon={Send}
					isLoading={isPendingResend}
					label={
						isPendingResend
							? `Resending invitation to ${user.name}`
							: `Resend invitation to ${user.name}`
					}
					variant="neutral"
					disabled={isResendingInvitation}
					onClick={onResendInvitation}
				/>
			) : null}
			{canResendInvitation ? (
				<ModuleTableActionButton
					variant="delete"
					label={`Cancel invitation for ${user.name}`}
					disabled={isResendingInvitation}
					onClick={onCancelInvitation}
				/>
			) : null}
			<ModuleTableActionLink
				variant="view"
				href={`${WorkspaceUsersManagementHref}/view/${user.id}`}
				label={`View ${user.name}`}
			/>
			<ModuleTableActionButton
				variant="edit"
				label={`Edit ${user.name}`}
				onClick={onEdit}
			/>
		</ModuleTableActions>
	);
}

function createActionColumn<TRecord>(
	header: string,
	className: string,
): ColumnDef<TRecord> {
	return {
		id: "actions",
		header,
		enableSorting: false,
		meta: { className, label: header },
	};
}

function createColumn(
	key: WorkspaceUsersTableColumnKey,
	header: string,
	className: string,
): ColumnDef<WorkspaceUsersTableRecord> {
	return {
		accessorKey: key,
		header,
		sortingFn: "alphanumeric",
		meta: { className, label: header },
	};
}
