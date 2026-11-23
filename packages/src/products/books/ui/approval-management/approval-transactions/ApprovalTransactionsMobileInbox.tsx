import { ChevronRight, ClipboardCheck, Filter, RefreshCw, Search } from "lucide-react";
import {
  AllApproversFilter,
  AllModulesFilter,
  AllRulesFilter,
  DoneStatus,
} from "@gr8books/frontend/products/books/constants/approval-management/ApprovalTransactionConstants";
import type { ApprovalTransactionRow } from "@gr8books/frontend/products/books/types/approval-management/ApprovalTransactionTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";

type Props = {
  rows: ApprovalTransactionRow[];
  pendingCount: number;
  totalCount: number;
  tab: "mine" | "all";
  visibleCount: number;
  filtersOpen: boolean;
  query: string;
  moduleOptions: AppAdvancedDropdownOption[];
  ruleOptions: AppAdvancedDropdownOption[];
  approverOptions: AppAdvancedDropdownOption[];
  selectedModuleCode: string;
  selectedRuleId: string;
  selectedApproverId: string;
  isLoading: boolean;
  isRefreshing: boolean;
  onTabChange: (tab: "mine" | "all") => void;
  onFiltersOpenChange: (open: boolean) => void;
  onVisibleCountChange: (count: number) => void;
  onQueryChange: (query: string) => void;
  onModuleChange: (value: string) => void;
  onRuleChange: (value: string) => void;
  onApproverChange: (value: string) => void;
  onRefresh: () => void;
  onReview: (record: ApprovalTransactionRow) => void;
};

export function ApprovalTransactionsMobileInbox(props: Props) {
  const hasFilters =
    props.selectedModuleCode !== AllModulesFilter ||
    props.selectedRuleId !== AllRulesFilter ||
    props.selectedApproverId !== AllApproversFilter;

  return (
    <div className="min-w-0 overflow-hidden rounded-xl border border-darknavy/10 bg-white shadow-sm md:hidden">
      <div className="border-b border-darknavy/10 px-4 pb-4 pt-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-darknavy">Approval inbox</h2>
            <p className="mt-0.5 text-xs text-darknavy/55">Review transactions that need your decision.</p>
          </div>
          <button
            type="button"
            aria-label="Refresh transactions"
            onClick={props.onRefresh}
            disabled={props.isRefreshing}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-darknavy/10 text-darknavy/70 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${props.isRefreshing ? "animate-spin" : ""}`} aria-hidden="true" />
          </button>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-1 rounded-lg bg-darknavy/5 p-1" role="tablist" aria-label="Approval transaction views">
          <button
            type="button"
            role="tab"
            aria-selected={props.tab === "mine"}
            onClick={() => props.onTabChange("mine")}
            className={`min-h-10 rounded-md px-2 text-sm font-semibold transition ${props.tab === "mine" ? "bg-white text-darknavy shadow-sm" : "text-darknavy/55"}`}
          >
            For my approval <span className="ml-1 rounded-full bg-skyblue/10 px-1.5 py-0.5 text-xs text-skyblue">{props.pendingCount}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={props.tab === "all"}
            onClick={() => props.onTabChange("all")}
            className={`min-h-10 rounded-md px-2 text-sm font-semibold transition ${props.tab === "all" ? "bg-white text-darknavy shadow-sm" : "text-darknavy/55"}`}
          >
            All transactions
          </button>
        </div>
        <div className="mt-4 flex gap-2">
          <label className="relative min-w-0 flex-1">
            <span className="sr-only">Search approval transactions</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-darknavy/40" aria-hidden="true" />
            <input
              type="search"
              value={props.query}
              onChange={(event) => props.onQueryChange(event.target.value)}
              placeholder="Search transactions"
              className="h-11 w-full rounded-lg border border-darknavy/10 bg-white pl-10 pr-3 text-sm text-darknavy outline-none placeholder:text-darknavy/35 focus:border-skyblue"
            />
          </label>
          <button
            type="button"
            aria-expanded={props.filtersOpen}
            onClick={() => props.onFiltersOpenChange(!props.filtersOpen)}
            className={`flex h-11 items-center gap-1.5 rounded-lg border px-3 text-sm font-semibold ${hasFilters ? "border-skyblue bg-skyblue/5 text-skyblue" : "border-darknavy/10 text-darknavy"}`}
          >
            <Filter className="h-4 w-4" aria-hidden="true" /> Filters
          </button>
        </div>
        {props.filtersOpen ? (
          <div className="mt-3 grid gap-3 rounded-lg bg-offwhite/60 p-3">
            <MobileFilter label="Module" value={props.selectedModuleCode} options={props.moduleOptions} onChange={props.onModuleChange} />
            <MobileFilter label="Rule" value={props.selectedRuleId} options={props.ruleOptions} onChange={props.onRuleChange} />
            <MobileFilter
              label="Approver"
              value={props.selectedApproverId}
              options={props.approverOptions}
              onChange={props.onApproverChange}
            />
          </div>
        ) : null}
      </div>

      <div className="space-y-3 bg-offwhite/35 p-3" role="tabpanel">
        {props.isLoading ? (
          <p role="status" className="py-10 text-center text-sm text-darknavy/55">
            Loading transactions...
          </p>
        ) : null}
        {!props.isLoading && props.rows.length === 0 ? (
          <div className="rounded-xl border border-dashed border-darknavy/15 bg-white px-5 py-10 text-center">
            <ClipboardCheck className="mx-auto h-8 w-8 text-skyblue/60" aria-hidden="true" />
            <h3 className="mt-3 text-sm font-semibold text-darknavy">
              {props.tab === "mine" ? "You're all caught up" : "No transactions found"}
            </h3>
            <p className="mt-1 text-xs text-darknavy/55">
              {props.tab === "mine"
                ? "There are no transactions for your approval with these filters."
                : "Try changing your search or filters."}
            </p>
          </div>
        ) : null}
        {props.rows.slice(0, props.visibleCount).map((record) => (
          <article key={record.id} className="min-w-0 rounded-xl border border-darknavy/10 bg-white p-4 shadow-sm shadow-darknavy/5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="break-all text-sm font-bold text-darknavy">{record.referenceNo}</p>
                <p className="mt-1 text-xs text-darknavy/50">
                  {record.moduleName} · {record.requestedAt}
                </p>
              </div>
              {record.canAct ? (
                <span className="shrink-0 rounded-full bg-skyblue/10 px-2 py-1 text-[11px] font-bold text-skyblue">Your turn</span>
              ) : null}
            </div>
            <div className="mt-3 flex items-center justify-between gap-3 border-t border-darknavy/5 pt-3">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-darknavy/45">Amount</p>
                <p className="mt-0.5 text-base font-bold text-darknavy">{record.amount}</p>
              </div>
              {!record.canAct ? (
                <span
                  className={`max-w-[48%] rounded-full border px-2 py-1 text-right text-[11px] font-medium leading-tight ${record.statusLabel === DoneStatus ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-amber-200 bg-amber-50 text-amber-800"}`}
                >
                  {record.statusLabel}
                </span>
              ) : null}
            </div>
            {record.remarks !== "-" ? <p className="mt-3 line-clamp-2 text-xs text-darknavy/65">{record.remarks}</p> : null}
            <button
              type="button"
              onClick={() => props.onReview(record)}
              className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-darknavy px-4 text-sm font-semibold text-white transition hover:bg-darknavy/90"
            >
              {record.canAct ? "Review for approval" : "View details"}
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </article>
        ))}
        {props.rows.length > props.visibleCount ? (
          <button
            type="button"
            onClick={() => props.onVisibleCountChange(props.visibleCount + 20)}
            className="min-h-11 w-full rounded-lg border border-darknavy/10 bg-white text-sm font-semibold text-darknavy"
          >
            Show more ({props.rows.length - props.visibleCount} remaining)
          </button>
        ) : null}
        {!props.isLoading && props.rows.length > 0 ? (
          <p className="pb-1 text-center text-xs text-darknavy/45">
            Showing {Math.min(props.visibleCount, props.rows.length)} of {props.tab === "mine" ? props.pendingCount : props.totalCount}{" "}
            transactions
          </p>
        ) : null}
      </div>
    </div>
  );
}

function MobileFilter({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: AppAdvancedDropdownOption[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="grid gap-1 text-xs font-semibold text-darknavy/65">
      {label}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full rounded-lg border border-darknavy/10 bg-white px-3 text-sm font-medium text-darknavy"
      >
        {options.map((option) => (
          <option key={String(option.value)} value={String(option.value)}>
            {option.name}
          </option>
        ))}
      </select>
    </label>
  );
}
