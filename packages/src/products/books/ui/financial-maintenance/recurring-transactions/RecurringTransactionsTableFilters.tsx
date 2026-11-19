"use client";

import { Download, RotateCcw } from "lucide-react";
import { FrequencyOptions, GenerationModeOptions, TransactionTypeOptions } from "@gr8books/frontend/products/books/constants/financial-maintenance/recurring-transactions/RecurringTransactionsConstants";
import type { RecurringTransactionsFilterValues } from "@gr8books/frontend/products/books/types/financial-maintenance/recurring-transactions/RecurringTransactionsTypes";

type Props = {
  filters: RecurringTransactionsFilterValues;
  onFilterChange: (field: keyof RecurringTransactionsFilterValues, value: string) => void;
  onReset: () => void;
  onExport: () => void;
};

const controlClass = "h-9 w-full rounded-md border border-darknavy/20 bg-white px-2.5 text-xs text-darknavy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue";

export function RecurringTransactionsTableFilters({ filters, onFilterChange, onReset, onExport }: Props) {
  return (
    <div className="grid gap-2 border-b border-darknavy/10 bg-white p-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-[minmax(14rem,2fr)_repeat(3,minmax(8rem,1fr))_minmax(9rem,1fr)_repeat(2,minmax(9rem,1fr))_auto]">
      <label className="grid gap-1 text-[11px] font-semibold text-darknavy/70">
        Search
        <input className={controlClass} placeholder="Template, party, or reference" value={filters.searchQuery} onChange={(event) => onFilterChange("searchQuery", event.target.value)} />
      </label>
      <label className="grid gap-1 text-[11px] font-semibold text-darknavy/70">
        Transaction Type
        <select className={controlClass} value={filters.transactionType} onChange={(event) => onFilterChange("transactionType", event.target.value)}>
          <option value="All Types">All Types</option>
          {TransactionTypeOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      </label>
      <label className="grid gap-1 text-[11px] font-semibold text-darknavy/70">
        Frequency
        <select className={controlClass} value={filters.frequency} onChange={(event) => onFilterChange("frequency", event.target.value)}>
          <option value="All Frequencies">All Frequencies</option>
          {FrequencyOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      </label>
      <label className="grid gap-1 text-[11px] font-semibold text-darknavy/70">
        Status
        <select className={controlClass} value={filters.status} onChange={(event) => onFilterChange("status", event.target.value)}>
          <option value="All Statuses">All Statuses</option>
          {["Active", "Paused", "Draft", "Completed"].map((status) => <option key={status}>{status}</option>)}
        </select>
      </label>
      <label className="grid gap-1 text-[11px] font-semibold text-darknavy/70">
        Generation Mode
        <select className={controlClass} value={filters.generationMode} onChange={(event) => onFilterChange("generationMode", event.target.value)}>
          <option value="All Modes">All Modes</option>
          {GenerationModeOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      </label>
      <label className="grid gap-1 text-[11px] font-semibold text-darknavy/70">
        Next Run From
        <input type="date" className={controlClass} value={filters.dateRangeStart} onChange={(event) => onFilterChange("dateRangeStart", event.target.value)} />
      </label>
      <label className="grid gap-1 text-[11px] font-semibold text-darknavy/70">
        Next Run To
        <input type="date" className={controlClass} value={filters.dateRangeEnd} onChange={(event) => onFilterChange("dateRangeEnd", event.target.value)} />
      </label>
      <div className="flex items-end gap-1">
        <button type="button" onClick={onReset} className="inline-flex h-9 items-center gap-1 rounded-md border border-darknavy/20 px-2 text-xs font-semibold text-darknavy hover:bg-offwhite"><RotateCcw className="h-3.5 w-3.5" /> Reset</button>
        <button type="button" onClick={onExport} className="inline-flex h-9 items-center gap-1 rounded-md border border-darknavy/20 px-2 text-xs font-semibold text-darknavy hover:bg-offwhite"><Download className="h-3.5 w-3.5" /> Export</button>
      </div>
    </div>
  );
}
