import { useState } from "react";
import Link from "next/link";
import {
  ChevronRight,
  ClipboardCheck,
  ExternalLink,
  FileText,
  Filter,
  Search,
  RefreshCw,
  ShoppingCart,
  Truck,
  UserRound,
  WalletCards,
} from "lucide-react";
import {
  AllApproversFilter,
  AllModulesFilter,
  AllRulesFilter,
  ApprovedStatus,
  DisapprovedStatus,
  ReturnedForRevisionStatus,
} from "@gr8books/frontend/products/books/constants/approval-management/ApprovalTransactionConstants";
import type { ApprovalTransactionRow } from "@gr8books/frontend/products/books/types/approval-management/ApprovalTransactionTypes";
import { getApprovalTransactionSourceHref } from "@gr8books/frontend/products/books/data/approval-management/ApprovalTransactionData";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useAuthProfileQuery } from "@gr8books/frontend/platform/hooks/auth/useAuthProfileQuery";

type Props = {
  rows: ApprovalTransactionRow[];
  summaryRows: ApprovalTransactionRow[];
  pendingCount: number;
  allTransactionsCount: number;
  canMonitorAll: boolean;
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
  selectedDateRange: string;
  activeCompanyName: string | null;
  isLoading: boolean;
  isRefreshing: boolean;
  onTabChange: (tab: "mine" | "all") => void;
  onFiltersOpenChange: (open: boolean) => void;
  onVisibleCountChange: (count: number) => void;
  onQueryChange: (query: string) => void;
  onModuleChange: (value: string) => void;
  onRuleChange: (value: string) => void;
  onApproverChange: (value: string) => void;
  onDateRangeChange: (value: string) => void;
  onRefresh: () => void;
  onReview: (record: ApprovalTransactionRow) => void;
};

type SummaryFilter = "pending" | "approved" | "rejected" | "returned" | null;

export function ApprovalTransactionsMobileInbox(props: Props) {
  const [summaryFilter, setSummaryFilter] = useState<SummaryFilter>(null);
  const accessToken = useAppStore((state) => state.accessToken);
  const authProfileQuery = useAuthProfileQuery({ accessToken });
  const currentUserId = authProfileQuery.data?.user.id;
  const hasFilters =
    props.selectedModuleCode !== AllModulesFilter ||
    props.selectedRuleId !== AllRulesFilter ||
    props.selectedApproverId !== AllApproversFilter ||
    props.selectedDateRange !== "30";
  const approvedToday = countDecisionsToday(props.summaryRows, ApprovedStatus, currentUserId);
  const rejectedToday = countDecisionsToday(props.summaryRows, DisapprovedStatus, currentUserId);
  const returnedToday = countDecisionsToday(props.summaryRows, ReturnedForRevisionStatus, currentUserId);
  const displayedRows = summaryFilter && summaryFilter !== "pending"
    ? props.rows.filter((row) => wasDecisionToday(row, summaryFilterStatus(summaryFilter), currentUserId))
    : props.rows;

  function selectSummaryFilter(filter: Exclude<SummaryFilter, null>) {
    if (summaryFilter === filter) {
      setSummaryFilter(null);
      return;
    }
    setSummaryFilter(filter);
    props.onTabChange(filter === "pending" ? "mine" : "all");
    if (filter !== "pending") {
      props.onQueryChange("");
      props.onModuleChange(AllModulesFilter);
      props.onRuleChange(AllRulesFilter);
      props.onApproverChange(AllApproversFilter);
      props.onDateRangeChange("all");
    }
    props.onVisibleCountChange(20);
  }

  function selectTab(tab: "mine" | "all") {
    setSummaryFilter(null);
    props.onTabChange(tab);
  }

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-offwhite/70 md:hidden">
      <div className="border-b border-darknavy/10 bg-gradient-to-b from-slate-200/70 to-white px-3 pb-3 pt-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold leading-tight text-darknavy">My Approvals ({props.pendingCount})</h2>
            <p className="mt-1 text-sm text-darknavy/70">Review and take action on pending transactions.</p>
          </div>
          <button
            type="button"
            aria-label="Refresh transactions"
            onClick={props.onRefresh}
            disabled={props.isRefreshing}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-darknavy/10 bg-white/80 text-darknavy/70 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${props.isRefreshing ? "animate-spin" : ""}`} aria-hidden="true" />
          </button>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-1 rounded-lg bg-white/70 p-1" role="tablist" aria-label="Approval transaction views">
          <button
            type="button"
            role="tab"
            aria-selected={props.tab === "mine"}
            onClick={() => selectTab("mine")}
            className={`min-h-11 rounded-md px-1 text-sm font-bold leading-tight transition ${props.tab === "mine" ? "bg-blue-700 text-white shadow-sm" : "text-darknavy/70"}`}
          >
            For My Action <span className="ml-1 rounded-full bg-skyblue/10 px-1.5 py-0.5 text-sm text-skyblue">{props.pendingCount}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={props.tab === "all"}
            onClick={() => selectTab("all")}
            className={`min-h-11 rounded-md px-1 text-sm font-bold leading-tight transition ${props.tab === "all" ? "bg-blue-700 text-white shadow-sm" : "text-darknavy/70"}`}
          >
            {props.canMonitorAll ? "All Transactions" : "My History"} <span className="ml-1 rounded-full bg-darknavy/5 px-1.5 py-0.5 text-sm">{props.allTransactionsCount}</span>
          </button>
        </div>
        <div className="mt-3 flex gap-2">
          <label className="relative min-w-0 flex-1">
            <span className="sr-only">Search approval transactions</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-darknavy/40" aria-hidden="true" />
            <input
              type="search"
              value={props.query}
              onChange={(event) => props.onQueryChange(event.target.value)}
              placeholder="Search by Doc. No., Party, Amount..."
              className="h-11 w-full rounded-lg border border-darknavy/15 bg-white pl-9 pr-2 text-base text-darknavy outline-none placeholder:text-darknavy/55 focus:border-skyblue"
            />
          </label>
          <button
            type="button"
            aria-label="More filters"
            title="More filters"
            aria-expanded={props.filtersOpen}
            onClick={() => props.onFiltersOpenChange(!props.filtersOpen)}
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border bg-white ${hasFilters ? "border-skyblue text-skyblue" : "border-darknavy/15 text-darknavy"}`}
          >
            <Filter className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <select aria-label="Module" value={props.selectedModuleCode} onChange={(event) => props.onModuleChange(event.target.value)} className="h-11 min-w-0 rounded-md border border-darknavy/15 bg-white px-2 text-base font-semibold text-darknavy">
            {props.moduleOptions.map((option) => <option key={String(option.value)} value={String(option.value)}>{option.value === AllModulesFilter ? "Module" : option.name}</option>)}
          </select>
          <select aria-label="Date range" value={props.selectedDateRange} onChange={(event) => props.onDateRangeChange(event.target.value)} className="h-11 min-w-0 rounded-md border border-darknavy/15 bg-white px-2 text-base font-semibold text-darknavy">
            <option value="7">Last 7 Days</option>
            <option value="30">Last 30 Days</option>
            <option value="90">Last 90 Days</option>
            <option value="all">All Time</option>
          </select>
          <div role="status" aria-label={`Active company: ${props.activeCompanyName ?? "Company"}`} title="Approval transactions show records for the active company." className="col-span-2 flex min-h-10 min-w-0 items-center rounded-md border border-darknavy/15 bg-white px-3 text-sm font-semibold text-darknavy">
            <span className="truncate">{props.activeCompanyName ?? "Company"}</span>
          </div>
        </div>
        {props.filtersOpen ? (
          <div className="mt-2 grid gap-2 rounded-lg bg-offwhite/60 p-3">
            <MobileFilter label="Approval rule" value={props.selectedRuleId} options={props.ruleOptions} onChange={props.onRuleChange} />
            <MobileFilter
              label="Approver"
              value={props.selectedApproverId}
              options={props.approverOptions}
              onChange={props.onApproverChange}
            />
          </div>
        ) : null}
      </div>

      <div className="space-y-2 bg-offwhite/70 p-2" role="tabpanel">
        {props.isLoading ? (
            <p role="status" className="py-10 text-center text-sm text-darknavy/55">
            Loading transactions...
          </p>
        ) : null}
        {!props.isLoading && displayedRows.length === 0 ? (
          <div className="rounded-xl border border-dashed border-darknavy/15 bg-white px-5 py-10 text-center">
            <ClipboardCheck className="mx-auto h-8 w-8 text-skyblue/60" aria-hidden="true" />
            <h3 className="mt-3 text-sm font-semibold text-darknavy">
              {props.tab === "mine" ? "You're all caught up" : "No transactions found"}
            </h3>
            <p className="mt-1 text-sm text-darknavy/70">
              {props.tab === "mine" ? "There are no transactions for your approval with these filters." : "Try changing your search or filters."}
            </p>
          </div>
        ) : null}
        {displayedRows.slice(0, props.visibleCount).map((record, index) => (
          <article key={record.id} className={`relative min-w-0 rounded-lg border bg-white shadow-sm ${index === 0 ? "border-blue-700 ring-1 ring-blue-700/15" : "border-darknavy/20"}`}>
            <div className="flex items-center gap-2 px-3 py-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-skyblue/10 text-skyblue" aria-hidden="true">
                <ApprovalModuleIcon record={record} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-1">
                  <p className="truncate text-sm font-extrabold leading-tight text-darknavy">{record.moduleName}</p>
                  <p className="shrink-0 text-sm font-extrabold leading-tight text-darknavy">{record.amount}</p>
                </div>
                <div className="flex items-center justify-between gap-1">
                  <DocumentReference record={record} onReview={() => props.onReview(record)} />
                  <span className={`shrink-0 rounded-full px-1.5 py-1 text-sm font-semibold leading-none ${record.canAct ? "bg-rose-100 text-rose-800" : record.transaction.status === ApprovedStatus ? "bg-emerald-50 text-emerald-700" : record.transaction.status === DisapprovedStatus ? "bg-rose-50 text-rose-700" : record.transaction.status === ReturnedForRevisionStatus ? "bg-amber-50 text-amber-800" : "bg-darknavy/5 text-darknavy/65"}`}>
                    {record.canAct ? formatRequestedAge(record.transaction.requestedAt) : record.statusLabel}
                  </span>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-x-2 gap-y-1 text-sm leading-snug text-darknavy/75">
                  <span className="flex min-w-0 items-center gap-1"><UserRound className="h-4 w-4 shrink-0" aria-hidden="true" /><span className="truncate">{record.currentApproverName}</span></span>
                  <span className="flex min-w-0 items-center gap-1"><ClipboardCheck className="h-4 w-4 shrink-0" aria-hidden="true" /><span className="truncate">{record.ruleName}</span></span>
                  <span className="col-span-2 flex min-w-0 items-center gap-1 pr-10"><FileText className="h-4 w-4 shrink-0" aria-hidden="true" /><span className="truncate">{record.remarks !== "-" ? record.remarks : "No description provided"}</span></span>
                </div>
              </div>
            </div>
            <button type="button" aria-label={`Review ${record.referenceNo}`} onClick={() => props.onReview(record)} className="absolute bottom-1 right-1 flex h-11 w-11 items-center justify-center rounded-lg text-darknavy/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue">
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </article>
        ))}
        {displayedRows.length > props.visibleCount ? (
          <button
            type="button"
            onClick={() => props.onVisibleCountChange(props.visibleCount + 20)}
            className="min-h-11 w-full rounded-lg border border-darknavy/10 bg-white text-sm font-semibold text-darknavy"
          >
            Show more ({displayedRows.length - props.visibleCount} remaining)
          </button>
        ) : null}
        {!props.isLoading && displayedRows.length > 0 ? (
          <p className="pb-1 text-center text-sm text-darknavy/70">
            Showing {Math.min(props.visibleCount, displayedRows.length)} of {summaryFilter ? displayedRows.length : props.tab === "mine" ? props.pendingCount : props.allTransactionsCount}{" "}
            transactions
          </p>
        ) : null}
      </div>

      <div className="mt-auto border-t border-darknavy/10 bg-white p-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <h3 className="mb-2 px-1 text-sm font-bold text-darknavy">Summary <span className="font-medium text-darknavy/55">(My Activity)</span></h3>
        <div className="grid grid-cols-2 gap-2 min-[420px]:grid-cols-4">
          <SummaryCard label="Pending" value={props.pendingCount} tone="blue" active={summaryFilter === "pending"} onClick={() => selectSummaryFilter("pending")} />
          <SummaryCard label="Approved Today" value={approvedToday} tone="green" active={summaryFilter === "approved"} onClick={() => selectSummaryFilter("approved")} />
          <SummaryCard label="Rejected Today" value={rejectedToday} tone="red" active={summaryFilter === "rejected"} onClick={() => selectSummaryFilter("rejected")} />
          <SummaryCard label="Returned Today" value={returnedToday} tone="amber" active={summaryFilter === "returned"} onClick={() => selectSummaryFilter("returned")} />
        </div>
      </div>
    </div>
  );
}

function SummaryCard({ label, value, tone, active, onClick }: { label: string; value: number | string; tone: "blue" | "green" | "red" | "amber"; active: boolean; onClick: () => void }) {
  const tones = {
    blue: "bg-skyblue/10 text-skyblue",
    green: "bg-emerald-50 text-emerald-700",
    red: "bg-rose-50 text-rose-700",
    amber: "bg-amber-50 text-amber-700",
  };

  return (
    <button type="button" aria-pressed={active} aria-label={`Filter ${label} transactions`} onClick={onClick} className={`min-h-11 min-w-0 cursor-pointer rounded-lg px-2 py-2.5 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue ${active ? "ring-2 ring-darknavy/60" : ""} ${tones[tone]}`}>
      <span className="block text-lg font-extrabold leading-none">{value}</span>
      <span className="mt-1 block text-sm font-semibold leading-tight">{label}</span>
    </button>
  );
}

function countDecisionsToday(rows: ApprovalTransactionRow[], status: string, userId?: number) {
  return rows.filter((row) => wasDecisionToday(row, status, userId)).length;
}

function summaryFilterStatus(filter: Exclude<SummaryFilter, "pending" | null>) {
  return filter === "approved" ? ApprovedStatus : filter === "rejected" ? DisapprovedStatus : ReturnedForRevisionStatus;
}

function wasDecisionToday(row: ApprovalTransactionRow, status: string, userId?: number) {
  if (userId === undefined) return false;
  const now = new Date();
  return row.transaction.approvers.some((approver) => {
    if (approver.userId !== userId || approver.status !== status || !approver.approvedAt) return false;
    const decidedAt = new Date(approver.approvedAt);
    return decidedAt.getFullYear() === now.getFullYear() && decidedAt.getMonth() === now.getMonth() && decidedAt.getDate() === now.getDate();
  });
}

function ApprovalModuleIcon({ record }: { record: ApprovalTransactionRow }) {
  const moduleName = record.moduleName.toLowerCase();
  if (moduleName.includes("purchase")) return <ShoppingCart className="h-4 w-4" />;
  if (moduleName.includes("delivery")) return <Truck className="h-4 w-4" />;
  if (moduleName.includes("collection") || moduleName.includes("receipt")) return <WalletCards className="h-4 w-4" />;
  return <FileText className="h-4 w-4" />;
}

function DocumentReference({ record, onReview }: { record: ApprovalTransactionRow; onReview: () => void }) {
  const href = getApprovalTransactionSourceHref(record);
  if (href) {
    return (
      <Link href={href} className="inline-flex min-w-0 items-center gap-1 text-sm font-bold text-skyblue underline decoration-skyblue/40 underline-offset-2">
        <span className="truncate">{record.referenceNo}</span>
        <ExternalLink className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
      </Link>
    );
  }
  return <button type="button" onClick={onReview} className="truncate text-left text-sm font-bold text-skyblue">{record.referenceNo}</button>;
}

function formatRequestedAge(value: string) {
  const requestedAt = new Date(value).getTime();
  if (!Number.isFinite(requestedAt)) return "Date unavailable";
  const elapsedHours = Math.max(0, Math.floor((Date.now() - requestedAt) / (60 * 60 * 1000)));
  if (elapsedHours < 1) return "<1 hr ago";
  if (elapsedHours < 24) return `${elapsedHours} hr${elapsedHours === 1 ? "" : "s"} ago`;
  const elapsedDays = Math.floor(elapsedHours / 24);
  return `${elapsedDays} day${elapsedDays === 1 ? "" : "s"} ago`;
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
    <label className="grid gap-1 text-sm font-semibold text-darknavy/70">
      {label}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 w-full rounded-lg border border-darknavy/10 bg-white px-3 text-base font-medium text-darknavy"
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
