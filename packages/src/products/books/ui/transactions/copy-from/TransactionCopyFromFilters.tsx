"use client";

import { RefreshCw, Search } from "lucide-react";
import type { AmountRangeValue } from "@gr8books/frontend/shared/data/amount-range-picker/AmountRangeData";
import { AmountRangePicker } from "@gr8books/frontend/shared/ui/amount-range-picker/AmountRangePicker";
import { DateRangePicker, type DateRangeValue } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

export type TransactionCopyFromFiltersValue = {
  amountRange: AmountRangeValue;
  dateRange: DateRangeValue;
  query: string;
};

export const EmptyCopyFromFilters: TransactionCopyFromFiltersValue = {
  amountRange: { from: "", to: "" },
  dateRange: { from: "", to: "" },
  query: "",
};

export function TransactionCopyFromFilters({
  amountLabel = "Amount Range",
  isRefreshing = false,
  value,
  onChange,
  onRefresh,
}: {
  amountLabel?: string;
  isRefreshing?: boolean;
  value: TransactionCopyFromFiltersValue;
  onChange: (value: TransactionCopyFromFiltersValue) => void;
  onRefresh?: () => void;
}) {
  function updateField<TKey extends keyof TransactionCopyFromFiltersValue>(field: TKey, nextValue: TransactionCopyFromFiltersValue[TKey]) {
    onChange({
      ...value,
      [field]: nextValue,
    });
  }

  return (
    <div className="grid gap-2.5 border-b border-darknavy/10 px-4 py-3 lg:grid-cols-[minmax(16rem,1fr)_minmax(18rem,22rem)_minmax(18rem,22rem)_auto]">
      <label className="relative min-w-0">
        <span className="absolute -top-2 left-3 z-10 bg-white px-1 text-xs font-semibold text-darknavy/70">Search</span>
        <span className="flex h-10 items-center gap-2 rounded-lg border border-darknavy/10 bg-white px-3 shadow-sm shadow-darknavy/5 transition focus-within:border-skyblue/45 focus-within:ring-4 focus-within:ring-skyblue/15">
          <Search className="h-4 w-4 text-darknavy/35" aria-hidden="true" />
          <input
            value={value.query}
            onChange={(event) => updateField("query", event.target.value)}
            placeholder="Search transaction"
            className="min-w-0 flex-1 bg-transparent text-sm font-medium text-darknavy outline-none placeholder:text-darknavy/35"
          />
        </span>
      </label>
      <DateRangePicker
        className="[&>button]:!h-10"
        label="Date Range"
        panelClassName="z-[150]"
        value={value.dateRange}
        onChange={(dateRange) => updateField("dateRange", dateRange)}
      />
      <AmountRangePicker
        className="[&>button]:!h-10"
        label={amountLabel}
        panelClassName="z-[150]"
        value={value.amountRange}
        onChange={(amountRange) => updateField("amountRange", amountRange)}
      />
      {onRefresh ? (
        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          aria-busy={isRefreshing}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-darknavy/10 bg-white text-darknavy/65 shadow-sm shadow-darknavy/5 transition hover:border-skyblue/25 hover:bg-skyblue/8 hover:text-darknavy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/20 disabled:cursor-wait"
          aria-label="Refresh"
          title="Refresh"
        >
          <RefreshCw className={joinClasses("h-4 w-4", isRefreshing && "animate-spin text-skyblue")} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}

