"use client";

import { useMemo } from "react";
import type { Table } from "@tanstack/react-table";
import {
  OcrCategories,
} from "@gr8books/frontend/products/books/constants/system-administration/ocr-maintenance/OcrMaintenanceConstants";
import type { OcrModuleConfigRecord } from "@gr8books/frontend/products/books/types/system-administration/ocr-maintenance/OcrMaintenanceTypes";
import {
  ModuleTableColumnVisibilityButton,
  ModuleTableFilterSelect,
  ModuleTableResetButton,
  ModuleTableSearch,
  ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";

export function OcrMaintenanceTableFilters({
  table,
  query,
  onQueryChange,
  categoryFilter,
  onCategoryFilterChange,
  statusFilter,
  onStatusFilterChange,
  hasActiveFilters,
  onResetFilters,
  isRefreshing,
  onRefresh,
}: {
  table?: Table<OcrModuleConfigRecord>;
  query: string;
  onQueryChange: (q: string) => void;
  categoryFilter: string;
  onCategoryFilterChange: (cat: string) => void;
  statusFilter: string;
  onStatusFilterChange: (st: string) => void;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  isRefreshing?: boolean;
  onRefresh: () => void;
}) {
  const categoryOptions = useMemo(
    () => [
      { label: "All Categories", value: "All Categories" },
      ...OcrCategories.map((cat) => ({ label: cat, value: cat })),
    ],
    [],
  );

  const statusOptions = useMemo(
    () => [
      { label: "All", value: "All" },
      { label: "Active", value: "Active" },
      { label: "Inactive", value: "Inactive" },
    ],
    [],
  );

  return (
    <ModuleTableToolbar className="!grid-cols-1 !gap-2 rounded-none border-x-0 border-t-0 !p-3 shadow-none sm:!gap-2 sm:!p-3 md:!grid-cols-[minmax(0,1fr)_auto]">
      <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-3 md:grid-cols-[minmax(14rem,1.6fr)_minmax(11rem,1fr)_minmax(9rem,0.8fr)]">
        {/* Search Input */}
        <ModuleTableSearch
          label="Search OCR configurations"
          value={query}
          onChange={onQueryChange}
          placeholder="Search by module, document type, code..."
        />

        {/* Category Filter */}
        <ModuleTableFilterSelect
          label="Category"
          value={categoryFilter}
          options={categoryOptions}
          onChange={onCategoryFilterChange}
        />

        {/* Status Filter */}
        <ModuleTableFilterSelect
          label="Status"
          value={statusFilter}
          options={statusOptions}
          onChange={onStatusFilterChange}
        />
      </div>

      {/* Table Options: Reset Filters (if active), Column Visibility & Refresh */}
      <div className="flex items-center gap-2 md:justify-end">
        {hasActiveFilters ? (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex h-12 items-center justify-center rounded-lg border border-dashed border-darknavy/20 bg-darknavy/5 px-3 text-xs font-semibold text-darknavy/70 transition hover:border-darknavy/40 hover:bg-darknavy/10 hover:text-darknavy shrink-0"
            title="Reset active search and filters"
          >
            Reset Filters
          </button>
        ) : null}
        {table ? (
          <div className="w-12 shrink-0">
            <ModuleTableColumnVisibilityButton table={table} />
          </div>
        ) : null}
        <div className="w-12 shrink-0">
          <ModuleTableResetButton
            className="px-2"
            isRefreshing={isRefreshing}
            onClick={onRefresh}
          >
            <span className="sr-only">Refresh</span>
          </ModuleTableResetButton>
        </div>
      </div>
    </ModuleTableToolbar>
  );
}
