import type { ReactNode } from "react";
import type { Table } from "@tanstack/react-table";

export type AccountLevel = "MAJOR" | "SUB1" | "SUB2" | "SUB3" | "SPECIFIC";

export type AccountType = "ASSET" | "LIABILITY" | "EQUITY" | "REVENUE" | "EXPENSE";

export type AccountNature = "DEBIT" | "CREDIT";

export type NormalBalance = AccountNature;

export type AccountStatus = "Active" | "Inactive";

export type StatementGroup = "Balance Sheet" | "Income Statement" | "Cash Flow";

export type ChartAccount = {
  id: string;
  accountNumber: string;
  accountName: string;
  accountLevel: AccountLevel;
  accountGroup: string | string[];
  parentId: string | null;
  accountType: AccountType;
  statementGroup: StatementGroup;
  statementSection: string;
  reportAlias: string;
  normalBalance: NormalBalance;
  description: string;
  status: AccountStatus;
  showInReports: boolean;
  isPostingAccount: boolean;
  isSystemDefault: boolean;
  isUserCreated: boolean;
  createdBy: string | null;
  createdAt: string;
  updatedBy: string | null;
  updatedAt: string;
  children?: ChartAccount[];
};

export type ChartAccountFormValues = Omit<
  ChartAccount,
  | "accountLevel"
  | "accountGroup"
  | "accountType"
  | "children"
  | "id"
  | "isSystemDefault"
  | "isUserCreated"
  | "normalBalance"
  | "status"
  | "createdBy"
  | "createdAt"
  | "updatedBy"
  | "updatedAt"
> & {
  accountLevel: AccountLevel | "";
  accountType: AccountType | "";
  normalBalance: NormalBalance | "";
  status: AccountStatus | "";
  /** Sub Account 1 only: the Module Settings sub-group to number in. Not stored. */
  subGroupName?: string;
};

export type FlattenedChartAccount = {
  account: ChartAccount;
  level: number;
  parentAccountNumber: string;
  parentPath: string;
};

export type FilterValue<TValue> = TValue | "All";

export type ChartAccountStructureFilter = "All" | "With Submodules" | "Without Submodules";

export type ChartOfAccountsNav = "All Accounts" | "Balance Sheet" | "Income Statement" | "Cash Flow";

export type ChartOfAccountsDrawerMode = "add" | "edit" | "view";

export type ChartOfAccountsDropPlacement = "before" | "inside" | "after";

export type ActiveDropTarget = {
  id: string;
  placement: ChartOfAccountsDropPlacement;
};

export type ChartOfAccountsFormProps = {
  account: ChartAccount | null;
  accounts: ChartAccount[];
  accountCodeError?: string;
  accountNameError?: string;
  availableAccountLevels: AccountLevel[];
  isAccountCodeLoading?: boolean;
  /** The user may edit the code: CUSTOM codes, or override allowed in Module Settings. */
  isAccountCodeTyped?: boolean;
  /** Sub Account 1 sub-group names for the selected type, from Module Settings. */
  subGroupOptions?: string[];
  isReadOnly?: boolean;
  parentAccountError?: string;
  submitted: boolean;
  values: ChartAccountFormValues;
  onFieldChange: <Key extends keyof ChartAccountFormValues>(key: Key, value: ChartAccountFormValues[Key]) => void;
  onParentChange: (parentId: string | null) => void;
};

export type ChartOfAccountsAccountFieldsProps = ChartOfAccountsFormProps;

export type ChartOfAccountsTableColumnKey =
  | "accountNumber"
  | "accountName"
  | "accountLevel"
  | "accountType"
  | "parentPath"
  | "statementGroup"
  | "statementSection"
  | "reportAlias"
  | "normalBalance"
  | "status"
  | "createdBy"
  | "createdAt"
  | "updatedBy"
  | "updatedAt";

export type SortDirection = "asc" | "desc";

export type ChartOfAccountsPermissions = {
  canCreate: boolean;
  canExport?: boolean;
  canUpdate: boolean;
  canView: boolean;
};

export type ChartOfAccountsDrawerProps = {
  account: ChartAccount | null;
  accounts: ChartAccount[];
  isOpen: boolean;
  isSaving?: boolean;
  mode?: ChartOfAccountsDrawerMode;
  parentAccount?: ChartAccount | null;
  /** Opened from a posting-account picker: the new account must be a posting (Specific) account of this type. */
  postingAccountType?: AccountType;
  /** Values a new account starts with, for example a group of a role's type or a bank's account code (applied last). */
  prefill?: Partial<ChartAccountFormValues>;
  /** Accounting Setup: the title must be new in the whole chart (decision 2026-12-16). */
  requireUniqueTitle?: boolean;
  saveResetToken?: number;
  onClose: () => void;
  onSave: (values: ChartAccountFormValues) => void;
};

export type ChartOfAccountsFiltersProps = {
  accountTypeFilter: FilterValue<AccountType>;
  activeTab: ChartOfAccountsNav;
  searchQuery: string;
  statusFilter: FilterValue<AccountStatus>;
  structureFilter: ChartAccountStructureFilter;
  exportAllRows: FlattenedChartAccount[];
  exportFilteredRows: FlattenedChartAccount[];
  isRefreshing: boolean;
  permissions: Pick<ChartOfAccountsPermissions, "canExport">;
  table: Table<FlattenedChartAccount>;
  onAccountTypeChange: (value: FilterValue<AccountType>) => void;
  onRefresh: () => void;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: FilterValue<AccountStatus>) => void;
  onStructureChange: (value: ChartAccountStructureFilter) => void;
  onTabChange: (value: ChartOfAccountsNav) => void;
};

export type ChartOfAccountsTableProps = {
  accounts: ChartAccount[];
  expandedIds: Set<string>;
  isLoading: boolean;
  isRefreshing: boolean;
  lastSyncedAt?: number | string | Date | null;
  table: Table<FlattenedChartAccount>;
  toolbar?: ReactNode;
  canDragRows: boolean;
  showHierarchyGuides: boolean;
  showParentColumn: boolean;
  permissions: Omit<ChartOfAccountsPermissions, "canExport">;
  onEdit: (account: ChartAccount) => void;
  onAddChild: (account: ChartAccount) => void;
  onStatusChange: (account: ChartAccount) => void;
  onDelete: (account: ChartAccount) => void;
  onReorderAccount: (accountId: string, overAccountId: string, placement: ChartOfAccountsDropPlacement) => void;
  onToggleExpanded: (accountId: string) => void;
  onView: (account: ChartAccount) => void;
};

export type ChartOfAccountsStatisticCardsProps = {
  flatAccounts: FlattenedChartAccount[];
  isLoading?: boolean;
};

export type ChartOfAccountsTableRowProps = {
  account: ChartAccount;
  activeDragAccount?: ActiveDragAccount;
  activeDropPlacement?: ChartOfAccountsDropPlacement | null;
  canDragRows: boolean;
  expandedIds: Set<string>;
  level: number;
  parentPath: string;
  parentAccount: ChartAccount | null;
  permissions: Omit<ChartOfAccountsPermissions, "canExport">;
  showHierarchyGuides: boolean;
  showParentColumn: boolean;
  visibleColumnIds: string[];
  onAddChild: (account: ChartAccount) => void;
  onEdit: (account: ChartAccount) => void;
  onStatusChange: (account: ChartAccount) => void;
  onDelete: (account: ChartAccount) => void;
  onToggleExpanded: (accountId: string) => void;
  onView: (account: ChartAccount) => void;
};

export type ActiveDragAccount = {
  id: string;
  isSpecific: boolean;
  parentId: string | null;
};
