import type {
  TransactionNumberInputMode,
  TransactionNumberScope,
  TransactionNumberSetupTableColumnKey,
  TransactionNumberStatus,
} from "@/app/src/products/accounting/types/system-administration/transaction-number-setup/TransactionNumberSetupTypes";

export const TransactionNumberSetupHref = "/accounting/system-administration/transaction-number-setup";

export const TransactionNumberSetupPaginationStorageKey = "system-administration.transaction-number-setup";
export const TransactionNumberAllScopesFilter = "any";

export const TransactionNumberInputModeOptions = ["Auto", "Manual"] as const satisfies readonly TransactionNumberInputMode[];

export const TransactionNumberScopeOptions = [
  { label: "All branches", value: "all" },
  { label: "Separate per branch", value: "branch" },
] as const satisfies ReadonlyArray<{
  label: string;
  value: TransactionNumberScope;
}>;

export const TransactionNumberScopeFilterOptions = [
  { label: "All Scopes", value: TransactionNumberAllScopesFilter },
  { label: "All Branches", value: "all" },
  { label: "Separate per Branch", value: "branch" },
] as const satisfies ReadonlyArray<{
  label: string;
  value: TransactionNumberScope | typeof TransactionNumberAllScopesFilter;
}>;

export const TransactionNumberActiveStatus = "Active" as const;
export const TransactionNumberInactiveStatus = "Inactive" as const;

export const TransactionNumberStatusOptions = [
  TransactionNumberActiveStatus,
  TransactionNumberInactiveStatus,
] as const satisfies readonly TransactionNumberStatus[];

export const TransactionNumberSetupTableColumns: Array<
  | {
      key: TransactionNumberSetupTableColumnKey;
      label: string;
      className: string;
    }
  | {
      id: "actions";
      label: string;
      className: string;
    }
> = [
  { key: "moduleName", label: "Module Name", className: "w-[18rem]" },
  { key: "inputMode", label: "Input", className: "w-[8rem]" },
  { key: "scope", label: "Mode", className: "w-[10rem]" },
  { key: "branchScope", label: "Branches", className: "w-[18rem]" },
  { key: "prefix", label: "Prefix", className: "w-[9rem]" },
  { key: "currentNumber", label: "Next Number", className: "w-[9rem]" },
  { key: "nextNumber", label: "Next Number", className: "w-[16rem]" },
  { key: "status", label: "Status", className: "w-[9rem]" },
  { id: "actions", label: "Actions", className: "w-[8rem]" },
];
