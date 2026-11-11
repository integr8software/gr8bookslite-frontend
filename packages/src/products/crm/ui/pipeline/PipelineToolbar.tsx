"use client";

import { LayoutGrid, List, Search, SlidersHorizontal } from "lucide-react";
import type { PipelineViewMode } from "../../types/pipeline/PipelineStageTypes";

interface PipelineToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  dateRange: string;
  onDateRangeChange: (value: string) => void;
  salesOwner: string;
  onSalesOwnerChange: (value: string) => void;
  productFilter: string;
  onProductFilterChange: (value: string) => void;
  leadSourceFilter: string;
  onLeadSourceFilterChange: (value: string) => void;
  uniqueSalesOwners: string[];
  uniqueProducts: string[];
  uniqueLeadSources: string[];
  viewMode: PipelineViewMode;
  onViewModeChange: (mode: PipelineViewMode) => void;
  onOpenManageStages: () => void;
}

export function PipelineToolbar({
  search,
  onSearchChange,
  dateRange,
  onDateRangeChange,
  salesOwner,
  onSalesOwnerChange,
  productFilter,
  onProductFilterChange,
  leadSourceFilter,
  onLeadSourceFilterChange,
  uniqueSalesOwners,
  uniqueProducts,
  uniqueLeadSources,
  viewMode,
  onViewModeChange,
  onOpenManageStages,
}: PipelineToolbarProps) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-darknavy/10 bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
      {/* Search Input */}
      <div className="relative w-full lg:max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-darknavy/40" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search opportunities..."
          className="w-full rounded-xl border border-darknavy/15 bg-white py-2 pl-10 pr-4 text-sm text-darknavy outline-none transition placeholder:text-darknavy/40 focus:border-skyblue focus:ring-2 focus:ring-skyblue/20"
        />
      </div>

      {/* Filters and Actions */}
      <div className="flex flex-wrap items-center gap-2.5">
        {/* Date Range Dropdown */}
        <select
          value={dateRange}
          onChange={(e) => onDateRangeChange(e.target.value)}
          aria-label="Date Range"
          className="rounded-xl border border-darknavy/15 bg-white px-3 py-2 text-xs font-medium text-darknavy outline-none transition hover:border-darknavy/30 focus:border-skyblue focus:ring-2 focus:ring-skyblue/20"
        >
          <option value="ALL">Date Range</option>
          <option value="THIS_MONTH">This Month</option>
          <option value="THIS_QUARTER">This Quarter</option>
          <option value="THIS_YEAR">This Year</option>
        </select>

        {/* Sales Owner Dropdown */}
        <select
          value={salesOwner}
          onChange={(e) => onSalesOwnerChange(e.target.value)}
          aria-label="Sales Owner"
          className="rounded-xl border border-darknavy/15 bg-white px-3 py-2 text-xs font-medium text-darknavy outline-none transition hover:border-darknavy/30 focus:border-skyblue focus:ring-2 focus:ring-skyblue/20"
        >
          <option value="ALL">Sales Owner</option>
          {uniqueSalesOwners.map((owner) => (
            <option key={owner} value={owner}>
              {owner}
            </option>
          ))}
        </select>

        {/* Product / Software Dropdown */}
        <select
          value={productFilter}
          onChange={(e) => onProductFilterChange(e.target.value)}
          aria-label="Product / Software"
          className="rounded-xl border border-darknavy/15 bg-white px-3 py-2 text-xs font-medium text-darknavy outline-none transition hover:border-darknavy/30 focus:border-skyblue focus:ring-2 focus:ring-skyblue/20"
        >
          <option value="ALL">Product / Software</option>
          {uniqueProducts.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>

        {/* Lead Source Dropdown */}
        <select
          value={leadSourceFilter}
          onChange={(e) => onLeadSourceFilterChange(e.target.value)}
          aria-label="Lead Source"
          className="rounded-xl border border-darknavy/15 bg-white px-3 py-2 text-xs font-medium text-darknavy outline-none transition hover:border-darknavy/30 focus:border-skyblue focus:ring-2 focus:ring-skyblue/20"
        >
          <option value="ALL">Lead Source</option>
          {uniqueLeadSources.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        {/* Manage Stages Button */}
        <button
          type="button"
          onClick={onOpenManageStages}
          className="inline-flex items-center gap-1.5 rounded-xl border border-darknavy/15 bg-white px-3 py-2 text-xs font-medium text-darknavy transition hover:bg-darknavy/5 hover:border-darknavy/30"
          title="Customize Progress Stages"
        >
          <SlidersHorizontal className="h-3.5 w-3.5 text-darknavy/60" />
          <span>Stages</span>
        </button>

        {/* View Switcher Toggle [ Board | Table ] */}
        <div className="flex items-center rounded-xl border border-darknavy/15 bg-darknavy/5 p-1">
          <button
            type="button"
            onClick={() => onViewModeChange("board")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              viewMode === "board"
                ? "bg-white text-darknavy shadow-xs"
                : "text-darknavy/60 hover:text-darknavy"
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span>Board</span>
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange("table")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              viewMode === "table"
                ? "bg-white text-darknavy shadow-xs"
                : "text-darknavy/60 hover:text-darknavy"
            }`}
          >
            <List className="h-3.5 w-3.5" />
            <span>Table</span>
          </button>
        </div>
      </div>
    </div>
  );
}
