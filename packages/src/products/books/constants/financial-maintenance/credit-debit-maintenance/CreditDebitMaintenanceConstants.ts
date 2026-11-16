import type { ColumnDef } from "@tanstack/react-table";
import type { CreditDebitMaintenanceRecord } from "@gr8books/frontend/products/books/types/financial-maintenance/credit-debit-maintenance/CreditDebitMaintenanceTypes";
import type { ModuleTableExportColumn } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";

export const CreditDebitMaintenanceHref = "/books/financial-maintenance/credit-debit-maintenance";
export const CreditDebitMaintenanceTitle = "Credit & Debit Maintenance";
export const CreditDebitMaintenanceStorageKey = "gr8books:credit-debit-maintenance:v1";
export const CreditDebitMaintenanceFormId = "credit-debit-maintenance-form";
export const CreditDebitMaintenanceQueryKey = "credit-debit-maintenance";
export const CreditDebitMaintenanceQueryKeys = {
  all: [CreditDebitMaintenanceQueryKey] as const,
  byKind: (kind: "Credit" | "Debit") => [CreditDebitMaintenanceQueryKey, kind] as const,
};
export const CreditDebitMemoKindOptions = ["Debit", "Credit"] as const;
export const CreditDebitMaintenanceStatusOptions = ["Active", "Inactive"] as const;
export const CreditDebitMaintenanceTableColumns: ColumnDef<CreditDebitMaintenanceRecord>[] = [
  { accessorKey: "memoType", header: "Memo Type", meta: { label: "Memo Type", className: "w-[20%]" } },
  { accessorKey: "memoKind", header: "Debit / Credit", meta: { label: "Debit / Credit", className: "w-[10%]" } },
  { accessorKey: "purpose", header: "Purpose", meta: { label: "Purpose", className: "w-[27%]" } },
  { accessorKey: "defaultAccount", header: "Default Account", meta: { label: "Default Account", className: "w-[25%]" } },
  { accessorKey: "status", header: "Status", meta: { label: "Status", className: "w-[8%]" } },
  { id: "actions", header: "Actions", enableSorting: false, enableHiding: false, meta: { label: "Actions", className: "w-[10%] text-center" } },
];
export const CreditDebitMaintenanceExportColumns: ModuleTableExportColumn<CreditDebitMaintenanceRecord>[] = [
  { id: "memoType", header: "Memo Type", value: (row) => row.memoType },
  { id: "memoKind", header: "Debit / Credit", value: (row) => row.memoKind },
  { id: "purpose", header: "Purpose", value: (row) => row.purpose },
  { id: "defaultAccount", header: "Default Account", value: (row) => row.defaultAccount },
  { id: "status", header: "Status", value: (row) => row.status },
];
