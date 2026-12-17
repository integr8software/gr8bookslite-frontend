import type { ChangeEventHandler } from "react";
import type { Row, Table } from "@tanstack/react-table";

export type DiscountType = "Percentage" | "Fixed";
export type DiscountTransactionType = "Purchases" | "Sales";
export type DiscountStatus = "Active" | "Inactive";
export type DiscountTypeFilter = "All" | DiscountTransactionType;
export type DiscountValueTypeFilter = "All" | DiscountType;
export type DiscountStatusFilter = "" | DiscountStatus;

export type Discount = {
  id: string;
  name: string;
  description: string;
  type: DiscountTransactionType;
  discountType: DiscountType;
  amount: number;
  status: DiscountStatus;
  accountId?: string;
  accountCode?: string;
  accountTitle?: string;
  accountGroupPath?: string;
  createdBy?: string | null;
  createdAt?: string;
  updatedBy?: string | null;
  updatedAt?: string;
};

export type DiscountsFormValues = {
  name: string;
  description: string;
  type: DiscountTransactionType;
  discountType: DiscountType;
  amount: string;
  status: DiscountStatus;
};

export type DiscountsFormErrors = Partial<Record<keyof DiscountsFormValues, string>>;

export type DiscountsActionMode = "add" | "edit" | "view";

export type DiscountsFormPageOptions = {
  existingDiscount?: Discount;
  isOpen?: boolean;
  mode?: DiscountsActionMode;
  onSaved?: (discount: Discount) => void;
  transactionType?: DiscountsFormValues["type"];
};

export type DiscountStoreOptions = {
  refetchOnMount?: boolean | "always";
};

export type DiscountsDrawerState = {
  discount?: Discount;
  initialValues?: DiscountsFormValues;
  mode: DiscountsActionMode;
} | null;

export type DiscountsDrawerProps = {
  discount?: Discount;
  isOpen: boolean;
  mode: DiscountsActionMode;
  onClose: () => void;
  onSaved?: (discount: Discount) => void;
  transactionType?: DiscountsFormValues["type"];
};

export type DiscountsTableColumnKey =
  | "name"
  | "description"
  | "type"
  | "discountType"
  | "amount"
  | "accountCode"
  | "accountTitle"
  | "status"
  | "createdBy"
  | "createdAt"
  | "updatedBy"
  | "updatedAt";

export type DiscountsTableRecord = Discount & {
  amountLabel: string;
  valueLabel: string;
};

export type DiscountsStatistics = {
  totalDiscounts: number;
  activeDiscounts: number;
  inactiveDiscounts: number;
  purchaseDiscounts: number;
  salesDiscounts: number;
  percentageDiscounts: number;
};

export type DiscountsPermissions = {
  canView: boolean;
  canCreate: boolean;
  canUpdate: boolean;
  canExport: boolean;
  canImport: boolean;
};

export type DiscountsListResult = {
  discounts: Discount[];
  statistics: DiscountsStatistics;
  permissions: DiscountsPermissions;
};

export type DiscountsTableProps = {
  discountTypeFilter: DiscountValueTypeFilter;
  filteredDiscounts: Discount[];
  hasActiveFilters: boolean;
  isLoading: boolean;
  isRefreshing: boolean;
  lastSyncedAt?: number | string | Date | null;
  permissions: DiscountsPermissions;
  query: string;
  statusFilter: DiscountStatusFilter;
  tableTypeFilter: DiscountTypeFilter;
  discounts: Discount[];
  onDiscountTypeFilterChange: (value: DiscountValueTypeFilter) => void;
  onEditDiscount: (discount: DiscountsTableRecord) => void;
  onQueryChange: (value: string) => void;
  onRefresh: () => void;
  onStatusFilterChange: (value: DiscountStatusFilter) => void;
  onToggleStatus: (discount: DiscountsTableRecord) => void;
  onTypeFilterChange: (value: DiscountTypeFilter) => void;
  onViewDiscount: (discount: DiscountsTableRecord) => void;
};

export type DiscountsStatisticCardsProps = {
  statistics: DiscountsStatistics;
  isLoading?: boolean;
};

export type DiscountsFieldsProps = {
  isTransactionTypeLocked?: boolean;
  errors: DiscountsFormErrors;
  generatedAccount: {
    accountCode: string;
    accountGroupPath: string;
    accountTitle: string;
  };
  isReadonly: boolean;
  values: DiscountsFormValues;
  onInputChange: ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>;
  onStatusChange: (value: DiscountsFormValues["status"]) => void;
};

export type DiscountsTableRowProps = {
  discount: DiscountsTableRecord;
  permissions: DiscountsPermissions;
  row?: Row<DiscountsTableRecord>;
  onEditDiscount: (discount: DiscountsTableRecord) => void;
  onToggleStatus: (discount: DiscountsTableRecord) => void;
  onViewDiscount: (discount: DiscountsTableRecord) => void;
};

export type DiscountsTableFiltersProps = {
  discountTypeFilter: DiscountValueTypeFilter;
  exportAllRows: DiscountsTableRecord[];
  exportFilteredRows: DiscountsTableRecord[];
  hasActiveFilters: boolean;
  isRefreshing: boolean;
  permissions: DiscountsPermissions;
  query: string;
  statusFilter: DiscountStatusFilter;
  table: Table<DiscountsTableRecord>;
  typeFilter: DiscountTypeFilter;
  onDiscountTypeFilterChange: (value: DiscountValueTypeFilter) => void;
  onQueryChange: (value: string) => void;
  onRefresh: () => void;
  onStatusFilterChange: (value: DiscountStatusFilter) => void;
  onTypeFilterChange: (value: DiscountTypeFilter) => void;
};

export type DiscountImportColumnId = "name" | "type" | "description" | "discountType" | "amount" | "status";

export type DiscountImportColumnHeader = {
  className: string;
  id: DiscountImportColumnId;
  label: string;
  stickyLeft?: number;
};

export type DiscountImportColumnWidths = Record<DiscountImportColumnId, number>;

export type DiscountImportCellErrors = Partial<Record<DiscountImportColumnId, string[]>>;

export type DiscountImportCellWarnings = Partial<Record<DiscountImportColumnId, string[]>>;

export type DiscountImportPreviewRow = {
  cellErrors: DiscountImportCellErrors;
  cellWarnings: DiscountImportCellWarnings;
  discount: Discount;
  id: string;
  rowErrors: string[];
  rowNumber: number;
};

export type DiscountImportProgress = {
  imported: number;
  total: number;
};

export type DiscountImportMode = "all-rows" | "all-valid" | "selected-valid";

export type ImportProgress = DiscountImportProgress;

export type DiscountsImportDialogProps = {
  existingDiscounts: Discount[];
  isOpen: boolean;
  onClose: () => void;
  onImportDiscounts: (discounts: Discount[]) => Promise<Discount[]>;
};
