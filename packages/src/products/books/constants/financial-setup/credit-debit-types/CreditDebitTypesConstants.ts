import type { ColumnDef } from "@tanstack/react-table";
import type { CreditDebitTypesRecord } from "@gr8books/frontend/products/books/types/financial-setup/credit-debit-types/CreditDebitTypesTypes";
import type { ModuleTableExportColumn } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";
import type { CreditDebitTypesImportColumnId, CreditDebitTypesImportColumnWidths } from "@gr8books/frontend/products/books/types/financial-setup/credit-debit-types/CreditDebitTypesTypes";
import { AppMaxFileUploadSizeBytes } from "@gr8books/frontend/shared/constants/app/AppConstants";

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
export const CreditDebitTypesImportTemplateHeaders = ["Memo Type", "Memo Category", "Purpose", "Default Account Code", "Default Account Title", "Status"];
export const CreditDebitTypesImportFieldOrder: CreditDebitTypesImportColumnId[] = ["name", "memoKind", "description", "accountCode", "accountTitle", "status"];
export const CreditDebitTypesImportColumnHeaders = CreditDebitTypesImportFieldOrder.map((id, index) => ({ id, label: CreditDebitTypesImportTemplateHeaders[index] }));
export const CreditDebitTypesImportDefaultColumnWidths: CreditDebitTypesImportColumnWidths = { name: 240, memoKind: 160, description: 300, accountCode: 160, accountTitle: 280, status: 130 };
export const CreditDebitTypesImportAcceptedFileExtensions = ".xlsx,.csv,.tsv,.txt";
export const CreditDebitTypesImportAcceptedFileLabel = ".xlsx, .csv, .tsv, .txt";
export const CreditDebitTypesImportPreviewGridLabel = "Credit and debit types import preview grid. Paste copied Excel rows here.";
export const CreditDebitTypesImportPreviewPageSize = 20;
export const CreditDebitTypesImportBatchSize = 25;
export const CreditDebitTypesImportMaxFileSizeBytes = AppMaxFileUploadSizeBytes;
/** "Code - Title" of the default account, or blank when the type has none yet. */
export const formatCreditDebitTypeAccount = (row: Pick<CreditDebitTypesRecord, "defaultCoaCode" | "defaultCoaTitle">) =>
  [row.defaultCoaCode, row.defaultCoaTitle].filter(Boolean).join(" - ");
export const CreditDebitTypesTableColumns: ColumnDef<CreditDebitTypesRecord>[] = [
  { accessorKey: "name", header: "Memo Type", meta: { label: "Memo Type", className: "w-[20%]" } },
  { accessorKey: "memoKind", header: "Memo Category", meta: { label: "Memo Category", className: "w-[10%]" } },
  { accessorKey: "description", header: "Purpose", meta: { label: "Purpose", className: "w-[27%]" } },
  { id: "defaultAccount", accessorFn: (row) => formatCreditDebitTypeAccount(row), header: "Default Account", meta: { label: "Default Account", className: "w-[25%]" } },
  { accessorKey: "status", header: "Status", meta: { label: "Status", className: "w-[8%]" } },
  { id: "actions", header: "Actions", enableSorting: false, enableHiding: false, meta: { label: "Actions", className: "w-[10%] text-center" } },
];
export const CreditDebitTypesExportColumns: ModuleTableExportColumn<CreditDebitTypesRecord>[] = [
  { id: "name", header: "Memo Type", value: (row) => row.name },
  { id: "memoKind", header: "Memo Category", value: (row) => row.memoKind },
  { id: "description", header: "Purpose", value: (row) => row.description },
  { id: "defaultAccountCode", header: "Default Account Code", value: (row) => row.defaultCoaCode },
  { id: "defaultAccountTitle", header: "Default Account Title", value: (row) => row.defaultCoaTitle },
  { id: "status", header: "Status", value: (row) => row.status },
];
