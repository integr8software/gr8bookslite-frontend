"use client";

import type { Table } from "@tanstack/react-table";
import { ScanText } from "lucide-react";
import type { OcrModuleConfigRecord } from "@/app/src/types/modules/system-administration/ocr-maintenance/OcrMaintenanceTypes";
import { OcrMaintenancePaginationStorageKey } from "@/app/src/constants/modules/system-administration/ocr-maintenance/OcrMaintenanceConstants";
import { ModuleTable } from "@/app/src/ui/shared/module/module-table/ModuleTable";
import { OcrMaintenanceTableRow } from "@/app/src/ui/modules/system-administration/ocr-maintenance/OcrMaintenanceTableRow";
import { OcrMaintenanceTableFilters } from "@/app/src/ui/modules/system-administration/ocr-maintenance/OcrMaintenanceTableFilters";

export function OcrMaintenanceTable({
  table,
  isLoading,
  isRefreshing = false,
  lastSyncedAt,
  onRefresh,
  query,
  onQueryChange,
  categoryFilter,
  onCategoryFilterChange,
  ocrFilter,
  onOcrFilterChange,
  statusFilter,
  onStatusFilterChange,
  hasActiveFilters,
  onResetFilters,
  onToggleStatus,
}: {
  table: Table<OcrModuleConfigRecord>;
  isLoading: boolean;
  isRefreshing?: boolean;
  lastSyncedAt?: number | string | Date | null;
  onRefresh: () => void;
  query: string;
  onQueryChange: (q: string) => void;
  categoryFilter: string;
  onCategoryFilterChange: (cat: string) => void;
  ocrFilter: string;
  onOcrFilterChange: (ocr: string) => void;
  statusFilter: string;
  onStatusFilterChange: (st: string) => void;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  onToggleStatus: (record: OcrModuleConfigRecord) => void;
}) {
  return (
    <div className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm">
      <ModuleTable
        variant="embedded"
        emptyTitle="No OCR Configurations Found"
        emptyDescription="No document types match your active filters or none have been configured yet."
        emptyIcon={<ScanText className="h-6 w-6 text-darknavy/40" aria-hidden="true" />}
        isLoading={isLoading}
        isSyncing={isRefreshing}
        lastSyncedAt={lastSyncedAt}
        minWidthClassName="min-w-[110rem] table-fixed"
        paginationStorageKey={OcrMaintenancePaginationStorageKey}
        paginationLabel="configurations"
        table={table}
        tableTitle="OCR Document Configurations"
        toolbar={
          <OcrMaintenanceTableFilters
            table={table}
            query={query}
            onQueryChange={onQueryChange}
            categoryFilter={categoryFilter}
            onCategoryFilterChange={onCategoryFilterChange}
            ocrFilter={ocrFilter}
            onOcrFilterChange={onOcrFilterChange}
            statusFilter={statusFilter}
            onStatusFilterChange={onStatusFilterChange}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={onResetFilters}
            isRefreshing={isRefreshing}
            onRefresh={onRefresh}
          />
        }
        renderRow={({ id, original }) => (
          <OcrMaintenanceTableRow
            key={id}
            record={original}
            onToggleStatus={onToggleStatus}
          />
        )}
      />
    </div>
  );
}
