import type { SortingState, VisibilityState } from "@tanstack/react-table";
import type {
  TermImportColumnId,
  TermImportColumnHeader,
  TermImportColumnWidths,
  PaymentTerms,
  PaymentTermsDatemode,
  PaymentTermsStatus,
  PaymentTermsType,
} from "@gr8books/frontend/products/books/types/financial-setup/payment-terms/PaymentTermsTypes";
import { ModuleImportFixedColumnsWidth } from "@gr8books/frontend/shared/constants/module/ModuleImportConstants";
import { getModuleRoute } from "@gr8books/frontend/products/books/data/navigation/ModuleCatalogData";
import type { ModuleTableExportColumn } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";

export const PaymentTermsHref = getModuleRoute("TM");

export const PaymentTermsApiPath = "/financial-setup/payment-terms";

export const PaymentTermsParentLabel = "Accounting master data";

export const PaymentTermsTitle = "Payment Terms";

export const PaymentTermsDescription = "Manage datemode and period definitions used for term reporting and payment cycles.";

export const PaymentTermsDrawerFormId = "payment-terms-drawer-form";

export const PaymentTermsTablePaginationStorageKey = "maintenance:financial-management:payment-terms";

export const PaymentTermsTypeLabel: Record<PaymentTermsType, string> = {
  CREDIT: "Credit Terms",
};

export const PaymentTermsTypeOptions = [
  "CREDIT",
] as const satisfies readonly PaymentTermsType[];

export const PaymentTermsTableColumns = [
  {
    key: "name",
    label: "Term Name",
    className: "w-[24%]",
  },
  {
    key: "description",
    label: "Description",
    className: "w-[26%]",
  },
  {
    key: "datemode",
    label: "Date Mode",
    className: "w-[12%] text-center",
  },
  {
    key: "period",
    label: "Period",
    className: "w-[10%] text-center",
  },
  {
    key: "createdBy",
    label: "Created By",
    className: "w-[14%]",
  },
  {
    key: "createdAt",
    label: "Date Created",
    className: "w-[16%]",
  },
  {
    key: "updatedBy",
    label: "Updated By",
    className: "w-[14%]",
  },
  {
    key: "updatedAt",
    label: "Date Modified",
    className: "w-[16%]",
  },
  {
    key: "status",
    label: "Status",
    className: "w-[12%] text-center",
  },
  {
    label: "Action",
    className: "w-[16%] text-center",
  },
] as const;

export const PaymentTermsTablePreferencesStorageKey = "gr8booksneo:payment-terms:table-preferences";
export const PaymentTermsTablePreferencesModuleKey = "maintenance:payment-terms";
export const PaymentTermsDefaultColumnOrder = PaymentTermsTableColumns.map((column) => ("key" in column ? column.key : "actions"));
export const PaymentTermsDefaultColumnVisibility: VisibilityState = {
  description: false,
  createdBy: false,
  createdAt: false,
  updatedBy: false,
  updatedAt: false,
};
export const PaymentTermsDefaultSorting: SortingState = [{ id: "name", desc: false }];

export const PaymentTermsExportColumns: ModuleTableExportColumn<PaymentTerms>[] = [
  ...PaymentTermsTableColumns.flatMap((column) =>
    "key" in column
      ? [
          {
            header: column.label,
            id: column.key,
            value: (term: PaymentTerms) => term[column.key],
          },
        ]
      : [],
  ),
];

export const PaymentTermsDatemodeOptions = ["Day", "Month", "Year", "Hour"] as const satisfies readonly PaymentTermsDatemode[];

export const PaymentTermsStatuses = {
  Active: "Active",
  Inactive: "Inactive",
} as const satisfies Record<string, PaymentTermsStatus>;

export const PaymentTermsStatusOptions = [
  PaymentTermsStatuses.Active,
  PaymentTermsStatuses.Inactive,
] as const satisfies readonly PaymentTermsStatus[];

export const PaymentTermsActionCopy = {
  add: {
    title: "New Payment Term",
    description: "Create a new term schedule for period reporting and financial tracking.",
  },
  edit: {
    title: "Edit Payment Term",
    description: "Update the term settings used for payment and reporting cycles.",
  },
  view: {
    title: "View Payment Term",
    description: "Review the configured term details before making changes.",
  },
} as const;

export const TermImportTemplateHeaders = ["Term Name", "Datemode", "Period", "Description", "Status"];

export const TermImportDefaultColumnIndexes: Record<TermImportColumnId, number> = {
  name: 0,
  datemode: 1,
  period: 2,
  description: 3,
  status: 4,
};

export const TermImportFieldOrder: TermImportColumnId[] = ["name", "datemode", "period", "description", "status"];

export const TermImportSelectionColumnWidth = ModuleImportFixedColumnsWidth;

export const TermImportDefaultColumnWidths: TermImportColumnWidths = {
  name: 240,
  datemode: 150,
  period: 120,
  description: 280,
  status: 130,
};

export const TermImportColumnHeaders: TermImportColumnHeader[] = [
  {
    className: "z-40 px-3",
    id: "name",
    label: "Term Name",
    stickyLeft: TermImportSelectionColumnWidth,
  },
  {
    className: "px-3",
    id: "datemode",
    label: "Datemode",
  },
  {
    className: "px-3",
    id: "period",
    label: "Period",
  },
  { className: "px-3", id: "description", label: "Description" },
  { className: "px-3", id: "status", label: "Status" },
];

export const TermImportPreviewColumnCount = TermImportFieldOrder.length + 1;
