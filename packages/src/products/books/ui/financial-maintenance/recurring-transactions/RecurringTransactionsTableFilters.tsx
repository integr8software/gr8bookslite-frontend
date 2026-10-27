"use client";

import { Calendar, Filter, Search } from "lucide-react";
import {
  FrequencyOptions,
  TransactionTypeOptions,
} from "@gr8books/frontend/products/books/constants/financial-maintenance/recurring-transactions/RecurringTransactionsConstants";
import type { RecurringTransactionsFilterValues } from "@gr8books/frontend/products/books/types/financial-maintenance/recurring-transactions/RecurringTransactionsTypes";

interface RecurringTransactionsTableFiltersProps {
  filters: RecurringTransactionsFilterValues;
  onFilterChange: (field: keyof RecurringTransactionsFilterValues, value: string) => void;
  onReset: () => void;
  onApplyFilter?: () => void;
}

export function RecurringTransactionsTableFilters({
  filters,
  onFilterChange,
  onReset,
  onApplyFilter,
}: RecurringTransactionsTableFiltersProps) {
  return (
    <div className="w-full px-4 py-2.5">
      {/* Desktop View: Strict One-Row Layout (xl and up) */}
      <div className="hidden xl:flex items-end gap-2.5 pb-0.5">
        {/* 1. Transaction Type */}
        <div className="flex flex-col gap-1 w-[145px] shrink-0">
          <label className="text-[11px] font-semibold text-darknavy/70 whitespace-nowrap">
            Transaction Type
          </label>
          <select
            value={filters.transactionType}
            onChange={(e) => onFilterChange("transactionType", e.target.value)}
            className="h-9 w-full rounded-md border border-darknavy/15 bg-white px-2.5 text-xs font-medium text-darknavy outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          >
            <option value="All Types">All Types</option>
            {TransactionTypeOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* 2. Frequency */}
        <div className="flex flex-col gap-1 w-[135px] shrink-0">
          <label className="text-[11px] font-semibold text-darknavy/70 whitespace-nowrap">
            Frequency
          </label>
          <select
            value={filters.frequency}
            onChange={(e) => onFilterChange("frequency", e.target.value)}
            className="h-9 w-full rounded-md border border-darknavy/15 bg-white px-2.5 text-xs font-medium text-darknavy outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          >
            <option value="All Frequencies">All Frequencies</option>
            {FrequencyOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* 3. Status */}
        <div className="flex flex-col gap-1 w-[120px] shrink-0">
          <label className="text-[11px] font-semibold text-darknavy/70 whitespace-nowrap">
            Status
          </label>
          <select
            value={filters.status}
            onChange={(e) => onFilterChange("status", e.target.value)}
            className="h-9 w-full rounded-md border border-darknavy/15 bg-white px-2.5 text-xs font-medium text-darknavy outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          >
            <option value="All Statuses">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Paused">Paused</option>
            <option value="Draft">Draft</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        {/* 4. Date Range */}
        <div className="flex flex-col gap-1 w-[205px] shrink-0">
          <label className="text-[11px] font-semibold text-darknavy/70 whitespace-nowrap">
            Date Range
          </label>
          <div className="relative flex items-center">
            <Calendar className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-darknavy/40" />
            <input
              type="text"
              readOnly
              value={`${filters.dateRangeStart} - ${filters.dateRangeEnd}`}
              className="h-9 w-full rounded-md border border-darknavy/15 bg-white pl-8 pr-2.5 text-xs font-medium text-darknavy outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* 5. Search Bar */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-darknavy/40" />
          <input
            type="text"
            placeholder="Search template name, party, or reference..."
            value={filters.searchQuery}
            onChange={(e) => onFilterChange("searchQuery", e.target.value)}
            className="h-9 w-full rounded-md border border-darknavy/15 bg-white pl-9 pr-3 text-xs font-medium text-darknavy placeholder:text-darknavy/40 outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          />
        </div>

        {/* 6. Reset Button */}
        <button
          type="button"
          onClick={onReset}
          className="h-9 shrink-0 rounded-md border border-darknavy/15 bg-white px-4 text-xs font-semibold text-darknavy transition hover:bg-darknavy/5 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          Reset
        </button>

        {/* 7. Filter Button */}
        <button
          type="button"
          onClick={onApplyFilter}
          className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-md bg-blue-600 px-4 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <Filter className="h-3.5 w-3.5 fill-white stroke-none" />
          <span>Filter</span>
        </button>
      </div>

      {/* Mobile & Tablet View: Clean 2-Tier Layout without horizontal scrolling (< xl) */}
      <div className="flex flex-col gap-2.5 xl:hidden">
        {/* Tier 1: Search Bar + Buttons */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1 min-w-0">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-darknavy/40" />
            <input
              type="text"
              placeholder="Search template, party..."
              value={filters.searchQuery}
              onChange={(e) => onFilterChange("searchQuery", e.target.value)}
              className="h-9 w-full rounded-md border border-darknavy/15 bg-white pl-9 pr-3 text-xs font-medium text-darknavy placeholder:text-darknavy/40 outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <button
            type="button"
            onClick={onReset}
            className="h-9 shrink-0 rounded-md border border-darknavy/15 bg-white px-3 text-xs font-semibold text-darknavy transition hover:bg-darknavy/5 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={onApplyFilter}
            className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-md bg-blue-600 px-3.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <Filter className="h-3.5 w-3.5 fill-white stroke-none" />
            <span>Filter</span>
          </button>
        </div>

        {/* Tier 2: 4-Filter Dropdowns Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
          {/* Transaction Type */}
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-semibold text-darknavy/70">
              Transaction Type
            </label>
            <select
              value={filters.transactionType}
              onChange={(e) => onFilterChange("transactionType", e.target.value)}
              className="h-9 w-full rounded-md border border-darknavy/15 bg-white px-2.5 text-xs font-medium text-darknavy outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            >
              <option value="All Types">All Types</option>
              {TransactionTypeOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Frequency */}
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-semibold text-darknavy/70">
              Frequency
            </label>
            <select
              value={filters.frequency}
              onChange={(e) => onFilterChange("frequency", e.target.value)}
              className="h-9 w-full rounded-md border border-darknavy/15 bg-white px-2.5 text-xs font-medium text-darknavy outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            >
              <option value="All Frequencies">All Frequencies</option>
              {FrequencyOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Status */}
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-semibold text-darknavy/70">
              Status
            </label>
            <select
              value={filters.status}
              onChange={(e) => onFilterChange("status", e.target.value)}
              className="h-9 w-full rounded-md border border-darknavy/15 bg-white px-2.5 text-xs font-medium text-darknavy outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            >
              <option value="All Statuses">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Paused">Paused</option>
              <option value="Draft">Draft</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          {/* Date Range */}
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-semibold text-darknavy/70">
              Date Range
            </label>
            <div className="relative flex items-center">
              <Calendar className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-darknavy/40" />
              <input
                type="text"
                readOnly
                value={`${filters.dateRangeStart} - ${filters.dateRangeEnd}`}
                className="h-9 w-full rounded-md border border-darknavy/15 bg-white pl-8 pr-2.5 text-xs font-medium text-darknavy outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
