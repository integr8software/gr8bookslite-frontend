import type { ColumnDef } from "@tanstack/react-table";
import type {
  CreditDebitTypesImportColumnHeader,
  CreditDebitTypesImportColumnId,
  CreditDebitTypesImportColumnWidths,
  CreditDebitTypesRecord,
} from "@gr8books/frontend/products/books/types/financial-setup/credit-debit-types/CreditDebitTypesTypes";
import { AppMaxFileUploadSizeBytes } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { ModuleImportFixedColumnsWidth } from "@gr8books/frontend/shared/constants/module/ModuleImportConstants";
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
  { accessorKey: "name", header: "Memo Type", size: 240, meta: { label: "Memo Type" } },
  { id: "accountCode", accessorFn: (row) => row.defaultCoaCode ?? "", header: "Account Code", size: 150, meta: { label: "Account Code" } },
  { id: "accountTitle", accessorFn: (row) => row.defaultCoaTitle ?? "", header: "Account Title", size: 240, meta: { label: "Account Title" } },
  { accessorKey: "memoKind", header: "Memo Category", size: 150, meta: { label: "Memo Category" } },
  { accessorKey: "description", header: "Purpose", size: 300, meta: { label: "Purpose" } },
  { accessorKey: "status", header: "Status", size: 140, meta: { label: "Status", className: "text-center" } },
  { id: "actions", header: "Action", size: 168, minSize: 168, enableSorting: false, enableHiding: false, meta: { label: "Action", className: "text-center", preserveWidth: true } },
];
export const CreditDebitTypesExportColumns: ModuleTableExportColumn<CreditDebitTypesRecord>[] = [
  { id: "name", header: "Memo Type", value: (row) => row.name },
  { id: "memoKind", header: "Memo Category", value: (row) => row.memoKind },
  { id: "description", header: "Purpose", value: (row) => row.description },
  { id: "defaultAccountCode", header: "Default Account Code", value: (row) => row.defaultCoaCode },
  { id: "defaultAccountTitle", header: "Default Account Title", value: (row) => row.defaultCoaTitle },
  { id: "status", header: "Status", value: (row) => row.status },
];

/** Import template headers, in the same order and wording as the export, so an exported file re-imports as is. */
export const CreditDebitTypesImportTemplateHeaders = ["Memo Type", "Memo Category", "Purpose", "Default Account Code", "Default Account Title", "Status"];
export const CreditDebitTypesImportFieldOrder: CreditDebitTypesImportColumnId[] = ["name", "memoKind", "description", "accountCode", "accountTitle", "status"];
export const CreditDebitTypesImportAcceptedFileExtensions = ".xlsx,.csv,.tsv,.txt";
export const CreditDebitTypesImportAcceptedFileLabel = ".xlsx, .csv, .tsv, .txt";
export const CreditDebitTypesImportDefaultColumnWidths: CreditDebitTypesImportColumnWidths = {
  name: 240,
  memoKind: 150,
  description: 300,
  accountCode: 190,
  accountTitle: 280,
  status: 130,
};
export const CreditDebitTypesImportColumnHeaders: CreditDebitTypesImportColumnHeader[] = [
  { className: "z-40 px-3", id: "name", label: "Memo Type", stickyLeft: ModuleImportFixedColumnsWidth },
  { className: "px-3", id: "memoKind", label: "Memo Category" },
  { className: "px-3", id: "description", label: "Purpose" },
  { className: "px-3", id: "accountCode", label: "Default Account Code" },
  { className: "px-3", id: "accountTitle", label: "Default Account Title" },
  { className: "px-3", id: "status", label: "Status" },
];
export const CreditDebitTypesImportPreviewGridLabel = "Credit and debit type import preview grid. Paste copied Excel rows here.";
export const CreditDebitTypesImportPreviewPageSize = 20;
export const CreditDebitTypesImportBatchSize = 25;
export const CreditDebitTypesImportMinFileSizeBytes = 1;
export const CreditDebitTypesImportMaxFileSizeBytes = AppMaxFileUploadSizeBytes;
