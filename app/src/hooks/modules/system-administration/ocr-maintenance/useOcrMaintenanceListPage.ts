"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  type ColumnDef,
  type ColumnOrderState,
  type PaginationState,
  type SortingState,
  type VisibilityState,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { normalizeLowercaseText } from "@/app/src/utils/string.util";
import { useOcrMaintenance } from "@/app/src/hooks/modules/system-administration/ocr-maintenance/useOcrMaintenance";
import {
  OcrMaintenanceHref,
  OcrTableColumns,
} from "@/app/src/constants/modules/system-administration/ocr-maintenance/OcrMaintenanceConstants";
import type {
  OcrDocumentCategory,
  OcrModuleConfigRecord,
} from "@/app/src/types/modules/system-administration/ocr-maintenance/OcrMaintenanceTypes";
import { calculateFieldConfidenceStats } from "@/app/src/data/modules/system-administration/ocr-maintenance/OcrMaintenanceData";

const DEFAULT_FILTER_VALUE = "All";
const DEFAULT_CATEGORY_FILTER_VALUE = "All Categories";

export function useOcrMaintenanceListPage() {
  const router = useRouter();
  const {
    records,
    activeCompanyId,
    activeCompanyName,
    isLoading,
    isRefreshing,
    lastSyncedAt,
    refreshRecords,
    statistics,
    toggleStatus,
    resetToDefaults,
  } = useOcrMaintenance();

  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>(
    DEFAULT_CATEGORY_FILTER_VALUE,
  );
  const [ocrFilter, setOcrFilter] = useState<string>(DEFAULT_FILTER_VALUE);
  const [statusFilter, setStatusFilter] = useState<string>(DEFAULT_FILTER_VALUE);

  const [pendingStatusRecord, setPendingStatusRecord] =
    useState<OcrModuleConfigRecord | null>(null);
  const [isMutatingStatus, setIsMutatingStatus] = useState(false);

  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const [sorting, setSorting] = useState<SortingState>([
    { id: "moduleName", desc: false },
  ]);

  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [columnOrder, setColumnOrder] = useState<ColumnOrderState>(() =>
    OcrTableColumns.map((col) => col.key),
  );

  const filteredRecords = useMemo(() => {
    const normalizedQuery = normalizeLowercaseText(query);

    return records.filter((rec) => {
      if (
        categoryFilter !== DEFAULT_CATEGORY_FILTER_VALUE &&
        rec.category !== (categoryFilter as OcrDocumentCategory)
      ) {
        return false;
      }

      if (ocrFilter === "Enabled" && !rec.ocrEnabled) {
        return false;
      }
      if (ocrFilter === "Disabled" && rec.ocrEnabled) {
        return false;
      }

      if (statusFilter !== DEFAULT_FILTER_VALUE && rec.status !== statusFilter) {
        return false;
      }

      if (!normalizedQuery) {
        return true;
      }

      return [
        rec.moduleName,
        rec.moduleCode,
        rec.documentType,
        rec.category,
        rec.reviewPolicy,
        rec.status,
      ].some((val) => normalizeLowercaseText(val).includes(normalizedQuery));
    });
  }, [records, query, categoryFilter, ocrFilter, statusFilter]);

  const columns = useMemo<ColumnDef<OcrModuleConfigRecord>[]>(() => {
    return OcrTableColumns.map((col) => {
      if (col.key === "actions") {
        return {
          id: "actions",
          header: col.label,
          enableSorting: false,
          enableHiding: false,
          meta: { className: col.className, label: col.label },
        };
      }
      if (col.key === "configuredFields") {
        return {
          id: "configuredFields",
          header: col.label,
          accessorFn: (row) =>
            row.fieldRules.filter((f) => f.extractionEnabled).length,
          sortingFn: "basic",
          meta: { className: col.className, label: col.label },
        };
      }
      if (col.key === "ocrEnabled") {
        return {
          id: "ocrEnabled",
          accessorKey: "ocrEnabled",
          header: col.label,
          sortingFn: (rowA, rowB) => {
            const a = rowA.original.ocrEnabled ? 1 : 0;
            const b = rowB.original.ocrEnabled ? 1 : 0;
            return a - b;
          },
          meta: { className: col.className, label: col.label },
        };
      }
      if (col.key === "defaultConfidenceThreshold") {
        return {
          id: "defaultConfidenceThreshold",
          accessorFn: (row) =>
            calculateFieldConfidenceStats(
              row.fieldRules,
              row.defaultConfidenceThreshold,
            ).average,
          header: col.label,
          sortingFn: "basic",
          meta: { className: col.className, label: col.label },
        };
      }
      if (col.key === "updatedAt") {
        return {
          id: "updatedAt",
          accessorKey: "updatedAt",
          header: col.label,
          sortingFn: "datetime",
          meta: { className: col.className, label: col.label },
        };
      }
      return {
        id: col.key,
        accessorKey: col.key,
        header: col.label,
        sortingFn: "alphanumeric",
        meta: { className: col.className, label: col.label },
      };
    });
  }, []);

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns table state handlers.
  const table = useReactTable({
    data: filteredRecords,
    columns,
    state: {
      pagination,
      sorting,
      columnVisibility,
      columnOrder,
    },
    enableMultiSort: false,
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnOrderChange: setColumnOrder,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  const handleAdd = () => {
    router.push(`${OcrMaintenanceHref}/add`);
  };

  const handleEdit = (record: OcrModuleConfigRecord) => {
    router.push(`${OcrMaintenanceHref}/edit/${record.id}`);
  };

  const handleView = (record: OcrModuleConfigRecord) => {
    router.push(`${OcrMaintenanceHref}/view/${record.id}`);
  };

  const handleToggleStatus = (record: OcrModuleConfigRecord) => {
    setPendingStatusRecord(record);
  };

  const confirmToggleStatus = async () => {
    if (!pendingStatusRecord) return;
    setIsMutatingStatus(true);
    try {
      await toggleStatus(pendingStatusRecord.id);
      setPendingStatusRecord(null);
    } finally {
      setIsMutatingStatus(false);
    }
  };

  const hasActiveFilters =
    query.trim().length > 0 ||
    categoryFilter !== DEFAULT_CATEGORY_FILTER_VALUE ||
    ocrFilter !== DEFAULT_FILTER_VALUE ||
    statusFilter !== DEFAULT_FILTER_VALUE;

  const resetFilters = () => {
    setQuery("");
    setCategoryFilter(DEFAULT_CATEGORY_FILTER_VALUE);
    setOcrFilter(DEFAULT_FILTER_VALUE);
    setStatusFilter(DEFAULT_FILTER_VALUE);
  };

  return {
    table,
    filteredRecords,
    records,
    activeCompanyId,
    activeCompanyName,
    isLoading,
    isRefreshing,
    lastSyncedAt,
    refreshRecords,
    statistics,
    query,
    setQuery,
    categoryFilter,
    setCategoryFilter,
    ocrFilter,
    setOcrFilter,
    statusFilter,
    setStatusFilter,
    hasActiveFilters,
    resetFilters,
    handleAdd,
    handleEdit,
    handleView,
    handleToggleStatus,
    pendingStatusRecord,
    setPendingStatusRecord,
    isMutatingStatus,
    confirmToggleStatus,
    resetToDefaults,
  };
}
