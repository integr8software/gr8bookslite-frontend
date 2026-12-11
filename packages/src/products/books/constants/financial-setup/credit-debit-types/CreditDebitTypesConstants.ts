import type { ColumnDef } from "@tanstack/react-table";
import type { CreditDebitTypesRecord } from "@gr8books/frontend/products/books/types/financial-setup/credit-debit-types/CreditDebitTypesTypes";
import type { ModuleTableExportColumn } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";

export const CreditDebitTypesHref = "/books/financial-setup/credit-debit-types";
export const CreditDebitTypesTitle = "Credit & Debit Types";
export const CreditDebitTypesStorageKey = "gr8books:credit-debit-types:v1";
export const CreditDebitTypesFormId = "credit-debit-types-form";
export const CreditDebitTypesQueryKey = "credit-debit-types";
export const CreditDebitTypesQueryKeys = {
  all: [CreditDebitTypesQueryKey] as const,
  byKind: (kind: "Credit" | "Debit") => [CreditDebitTypesQueryKey, kind] as const,
};
export const CreditDebitMemoKindOptions = ["Debit", "Credit"] as const;
export const CreditDebitTypesStatusOptions = ["Active", "Inactive"] as const;
export const CreditDebitTypesTableColumns: ColumnDef<CreditDebitTypesRecord>[] = [
  { accessorKey: "memoType", header: "Memo Type", meta: { label: "Memo Type", className: "w-[20%]" } },
  { accessorKey: "memoKind", header: "Debit / Credit", meta: { label: "Debit / Credit", className: "w-[10%]" } },
  { accessorKey: "purpose", header: "Purpose", meta: { label: "Purpose", className: "w-[27%]" } },
  { accessorKey: "defaultAccount", header: "Default Account", meta: { label: "Default Account", className: "w-[25%]" } },
  { accessorKey: "status", header: "Status", meta: { label: "Status", className: "w-[8%]" } },
  { id: "actions", header: "Actions", enableSorting: false, enableHiding: false, meta: { label: "Actions", className: "w-[10%] text-center" } },
];
export const CreditDebitTypesExportColumns: ModuleTableExportColumn<CreditDebitTypesRecord>[] = [
  { id: "memoType", header: "Memo Type", value: (row) => row.memoType },
  { id: "memoKind", header: "Debit / Credit", value: (row) => row.memoKind },
  { id: "purpose", header: "Purpose", value: (row) => row.purpose },
  { id: "defaultAccount", header: "Default Account", value: (row) => row.defaultAccount },
  { id: "status", header: "Status", value: (row) => row.status },
];
