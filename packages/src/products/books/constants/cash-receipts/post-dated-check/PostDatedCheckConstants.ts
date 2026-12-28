import type { ColumnDef, ColumnOrderState, SortingState, VisibilityState } from "@tanstack/react-table";
import { getModuleRoute } from "@gr8books/frontend/products/books/data/navigation/ModuleCatalogData";
import type {
  PostDatedCheckEntryColumnId,
  PostDatedCheckMonitorRow,
  PostDatedCheckMonitorStatus,
  PostDatedCheckRecord,
} from "@gr8books/frontend/products/books/types/cash-receipts/post-dated-check/PostDatedCheckTypes";

export const PostDatedCheckHref = getModuleRoute("PDCW");
export const PostDatedCheckApiPath = "/cash-receipts/post-dated-check";
export const PostDatedCheckStatuses = ["Draft", "For Approval", "Posted", "Disapproved", "Cancelled"] as const;
export const PostDatedCheckTypeOptions = [
  { label: "Lodgment", name: "Lodgment", value: "Lodgment" },
  { label: "Release", name: "Release", value: "Release" },
] as const;
export const PostDatedCheckTypeFilterOptions = [
  { label: "All types", value: "all" },
  { label: "Lodgment", value: "Lodgment" },
  { label: "Release", value: "Release" },
];
export const PostDatedCheckStatusFilterOptions = [
  { label: "All statuses", value: "all" },
  ...PostDatedCheckStatuses.map((status) => ({ label: status, value: status })),
];
export const PostDatedCheckMonitorFilterOptions = [
  { label: "All checks", value: "all" },
  { label: "On Hand", value: "On Hand" },
  { label: "Not Yet Due", value: "Not Yet Due" },
  { label: "Due Soon", value: "Due Soon" },
  { label: "Matured", value: "Matured" },
  { label: "Released", value: "Released" },
];
export const PostDatedCheckOverviewTabs = [
  { id: "registry", label: "Registry" },
  { id: "monitoring", label: "Check Monitoring" },
] as const;

export const PostDatedCheckRowNumberColumnWidth = 48;
export const PostDatedCheckEntryPreferencesStorageKey = "gr8books:post-dated-check:entry-table-preferences";
export const PostDatedCheckEntryColumnOrder: PostDatedCheckEntryColumnId[] = ["pdcDate", "pdcBank", "pdcNo", "amount", "referenceNo"];
export const PostDatedCheckEntryColumnLabels: Record<PostDatedCheckEntryColumnId, string> = {
  pdcDate: "Check Date",
  pdcBank: "Bank",
  pdcNo: "Check Number",
  amount: "Amount",
  referenceNo: "Reference No.",
};
export const PostDatedCheckEntryColumnWidths: Record<PostDatedCheckEntryColumnId, number> = {
  pdcDate: 170,
  pdcBank: 240,
  pdcNo: 200,
  amount: 170,
  referenceNo: 200,
};
export const PostDatedCheckRequiredEntryColumnIds = new Set<PostDatedCheckEntryColumnId>(["pdcDate", "pdcBank", "pdcNo", "amount"]);

export const PostDatedCheckRegistryPaginationStorageKey = "cash-receipts-post-dated-check";
export const PostDatedCheckMonitorPaginationStorageKey = "cash-receipts-post-dated-check-monitoring";
export const PostDatedCheckPageSizeOptions = [5, 10, 15, 20, 25, 50];

export const PostDatedCheckRegistryColumns: ColumnDef<PostDatedCheckRecord>[] = [
  { accessorKey: "registryNo", header: "Registry No.", meta: { className: "w-[11rem]" } },
  { accessorKey: "registryDate", header: "Registry Date", meta: { className: "w-[9rem]" } },
  { accessorKey: "type", header: "Type", meta: { className: "w-[8rem]" } },
  { accessorKey: "partyName", header: "Party Name", meta: { className: "w-[17rem]" } },
  { accessorKey: "totalAmount", header: "Total Amount", meta: { className: "w-[11rem]" } },
  { accessorKey: "status", header: "Status", meta: { className: "w-[9rem]" } },
  { accessorKey: "createdBy", header: "Created By", meta: { className: "w-[12rem]" } },
  { accessorKey: "createdAt", header: "Date Created", meta: { className: "w-[12rem]" } },
  { accessorKey: "updatedBy", header: "Updated By", meta: { className: "w-[12rem]" } },
  { accessorKey: "updatedAt", header: "Date Modified", meta: { className: "w-[12rem]" } },
  { id: "actions", header: "Actions", enableSorting: false, meta: { className: "w-[10rem] text-center" } },
];
export const PostDatedCheckRegistryPreferencesStorageKey = "gr8booksneo:post-dated-check:table-preferences";
export const PostDatedCheckRegistryPreferencesModuleKey = "cash-receipts:post-dated-check";
export const PostDatedCheckRegistryDefaultColumnOrder: ColumnOrderState = [
  "registryNo",
  "registryDate",
  "type",
  "partyName",
  "totalAmount",
  "status",
  "createdBy",
  "createdAt",
  "updatedBy",
  "updatedAt",
  "actions",
];
export const PostDatedCheckRegistryDefaultColumnVisibility: VisibilityState = {
  createdBy: false,
  createdAt: false,
  updatedBy: false,
  updatedAt: false,
};
export const PostDatedCheckRegistryDefaultSorting: SortingState = [];

export const PostDatedCheckMonitorColumns: ColumnDef<PostDatedCheckMonitorRow>[] = [
  { accessorKey: "lodgmentNo", header: "Lodgment No.", size: 150, minSize: 130 },
  { accessorKey: "partyName", header: "Party Name", size: 220, minSize: 140 },
  { accessorKey: "pdcBank", header: "Bank", size: 150, minSize: 105 },
  { accessorKey: "pdcNo", header: "Check No.", size: 140, minSize: 115 },
  { accessorKey: "pdcDate", header: "Check Date", size: 130, minSize: 115 },
  { accessorKey: "daysToMaturity", header: "Days to Maturity", size: 165, minSize: 150 },
  { accessorKey: "amount", header: "Amount", size: 150, minSize: 130 },
  { accessorKey: "referenceNo", header: "Reference No.", size: 150, minSize: 140 },
  { accessorKey: "releaseNo", header: "Release No.", size: 150, minSize: 130 },
  { accessorKey: "status", header: "Status", size: 130, minSize: 120 },
  { accessorKey: "createdBy", header: "Created By", size: 170, minSize: 130 },
  { accessorKey: "createdAt", header: "Date Created", size: 190, minSize: 170 },
  { accessorKey: "updatedBy", header: "Updated By", size: 170, minSize: 130 },
  { accessorKey: "updatedAt", header: "Date Modified", size: 190, minSize: 170 },
];
export const PostDatedCheckMonitorPreferencesStorageKey = "gr8booksneo:post-dated-check-monitoring:table-preferences";
export const PostDatedCheckMonitorPreferencesModuleKey = "cash-receipts:post-dated-check-monitoring";
export const PostDatedCheckMonitorDefaultColumnOrder: ColumnOrderState = [
  "lodgmentNo",
  "partyName",
  "pdcBank",
  "pdcNo",
  "pdcDate",
  "daysToMaturity",
  "amount",
  "referenceNo",
  "releaseNo",
  "status",
  "createdBy",
  "createdAt",
  "updatedBy",
  "updatedAt",
];
export const PostDatedCheckMonitorDefaultColumnVisibility: VisibilityState = {
  referenceNo: false,
  releaseNo: false,
  createdBy: false,
  createdAt: false,
  updatedBy: false,
  updatedAt: false,
};
export const PostDatedCheckMonitorDefaultSorting: SortingState = [];

export const PostDatedCheckMonitorStatusClassNames: Record<PostDatedCheckMonitorStatus, string> = {
  "Not Yet Due": "module-status-badge-draft border-blue-200! bg-blue-50! text-blue-700!",
  "Due Soon": "module-status-badge-warning border-amber-200! bg-amber-50! text-amber-700!",
  Matured: "module-status-badge-danger border-red-200! bg-red-50! text-red-700!",
  Released: "module-status-badge-neutral border-slate-200! bg-slate-50! text-slate-600!",
};
