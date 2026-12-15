import type { ReactNode } from "react";
import { AlertTriangle, CheckCircle2, Info, Layers, Loader2, UserRound } from "lucide-react";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { ModuleInfoTooltip } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleInfoTooltip";
import {
  CashAdvanceLimitResultLabels,
  CashAdvanceRestrictingLimitLabels,
  describeCashAdvanceLimitBlock,
  describeCashAdvanceLimitWarning,
} from "@gr8books/frontend/products/books/data/cash-disbursements/cash-advance/CashAdvanceLimitData";
import type {
  CashAdvanceLimitLine,
  CashAdvanceLimitSummary as Summary,
} from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceLimitTypes";

type Props = {
  summary: Summary | null;
  isLoading?: boolean;
  isError?: boolean;
  hasCashAdvanceType: boolean;
};

const chipClassName = "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold";

/**
 * Limit Information for the accountable employee: the Employee Limit (all Cash Advance
 * Types), the selected Cash Advance Type Limit (this employee, this type) and the maximum
 * additional amount allowed by both. Values come from the backend balances endpoint; only
 * the typed amount is evaluated here as a preview. The backend check on submit is final.
 */
export function CashAdvanceLimitSummary({ summary, isLoading, isError, hasCashAdvanceType }: Props) {
  // Amounts only (no currency symbol), like the form's other money fields.
  const money = formatAmount;

  return (
    <div className="grid min-w-0 content-start gap-3">
      {isLoading && !summary ? (
        <p className="flex items-center gap-2 py-6 text-sm text-darknavy/60" aria-live="polite">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Checking Cash Advance limits...
        </p>
      ) : isError || !summary ? (
        // An error is never presented as "no limit"; the backend still checks limits on submit.
        <p role="alert" className="rounded-md border border-coralpink/30 bg-coralpink/5 px-3 py-2 text-sm text-coralpink">
          Limit information is unavailable. Limits will still be checked when the Cash Advance is submitted.
        </p>
      ) : (
        <>
          <LimitColumns>
            <LimitCard
              icon={<UserRound className="h-4 w-4" aria-hidden="true" />}
              title="Employee Limit"
              line={summary.employee}
              money={money}
            />
            <LimitCard
              icon={<Layers className="h-4 w-4" aria-hidden="true" />}
              title="Cash Advance Type Limit"
              line={summary.type}
              money={money}
              emptyText={hasCashAdvanceType ? undefined : "Select a Cash Advance Type"}
            />
          </LimitColumns>

          {summary.maximumAvailable !== null ? (
            <div className={limitTotalRowClassName}>
              <span className="flex min-w-0 flex-col">
                <span className="flex items-center gap-1.5 text-sm font-bold text-darknavy">
                  Maximum Available
                  <ModuleInfoTooltip
                    label="How the maximum available amount is set"
                    title="The lower available balance of the configured limits, after ongoing advances. A limit that is not configured does not restrict the amount."
                  />
                </span>
                {summary.restrictingLimit ? (
                  <span className="text-xs text-darknavy/60">{CashAdvanceRestrictingLimitLabels[summary.restrictingLimit]}</span>
                ) : null}
              </span>
              <span className="text-sm font-bold tabular-nums text-darknavy">{money(summary.maximumAvailable)}</span>
            </div>
          ) : (
            <div className={limitTotalRowClassName}>
              <span className="text-sm font-bold text-darknavy">Total Ongoing Advances</span>
              <span className="text-sm font-bold tabular-nums text-darknavy">{money(summary.totalOngoing)}</span>
            </div>
          )}

          <ExceededNotice summary={summary} money={money} />
        </>
      )}
    </div>
  );
}

/** Limit Information before an employee is chosen: the same layout, with prompts instead of values. */
export function CashAdvanceLimitPlaceholder() {
  return (
    <div className="grid min-w-0 content-start gap-3">
      <LimitColumns>
        <LimitCard icon={<UserRound className="h-4 w-4" aria-hidden="true" />} title="Employee Limit" emptyText="Select an employee" />
        <LimitCard icon={<Layers className="h-4 w-4" aria-hidden="true" />} title="Cash Advance Type Limit" emptyText="Select an employee" />
      </LimitColumns>
      <div className={limitTotalRowClassName}>
        <span className="text-sm font-bold text-darknavy">Total Ongoing Advances</span>
        <span className="text-sm font-bold tabular-nums text-darknavy">—</span>
      </div>
    </div>
  );
}

/** Strong rule above the total: everything below it is the total. */
const limitTotalRowClassName = "flex flex-wrap items-center justify-between gap-2 border-t border-darknavy pt-3";

/** Columns are separated by a divider only between them, like Approval History / Audit Trail. */
function LimitColumns({ children }: { children: ReactNode }) {
  return <div className="grid min-w-0 gap-4 sm:grid-cols-2 sm:gap-0 sm:divide-x sm:divide-slate-200">{children}</div>;
}

/** Limit status shown in the Limit Information section header. */
export function CashAdvanceLimitStatusChip({
  summary,
  isLoading,
  isError,
}: {
  summary: Summary | null;
  isLoading?: boolean;
  isError?: boolean;
}) {
  if (isLoading && !summary) return <span className={`${chipClassName} border-darknavy/15 bg-offwhite text-darknavy/70`}>Checking...</span>;
  if (isError || !summary)
    return <span className={`${chipClassName} border-coralpink/40 bg-coralpink/10 text-coralpink`}>Unavailable</span>;
  if (summary.result === "NO_LIMIT")
    return <span className={`${chipClassName} border-darknavy/20 bg-offwhite text-darknavy/75`}>No configured limit</span>;
  if (!summary.isOverLimit) {
    return (
      <span className={`${chipClassName} border-emerald-600/30 bg-emerald-50 text-emerald-800`}>
        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
        {CashAdvanceLimitResultLabels[summary.result]}
      </span>
    );
  }
  return (
    <span
      className={`${chipClassName} ${summary.isBlocking ? "border-coralpink/40 bg-coralpink/10 text-coralpink" : "border-amber-500/40 bg-amber-50 text-amber-800"}`}
    >
      <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
      {CashAdvanceLimitResultLabels[summary.result]}
    </span>
  );
}

function LimitCard({
  icon,
  title,
  line,
  money,
  emptyText,
}: {
  icon: ReactNode;
  title: string;
  /** Omitted only with `emptyText` (no employee selected yet). */
  line?: CashAdvanceLimitLine;
  money?: (value: number) => string;
  emptyText?: string;
}) {
  // Same lining as Approval History / Audit Trail (ModuleApprovalAuditPanel): a divided column, not a nested card.
  return (
    <div className="grid min-w-0 content-start sm:px-4 sm:first:pl-0 sm:last:pr-0">
      <div
        className={joinClasses(
          "mb-2 flex min-w-0 items-center gap-2 border-b pb-2",
          // Same underline as the Approval History / Audit Trail titles.
          line?.exceeded ? "border-coralpink/40 text-coralpink" : "border-[rgb(var(--skyblue-rgb)/0.35)] text-darknavy",
        )}
      >
        <span className="shrink-0">{icon}</span>
        <span className="truncate text-sm font-bold">{title}</span>
      </div>
      <div className="grid gap-1 text-sm text-darknavy">
        {emptyText || !line || !money ? (
          <p>{emptyText ?? "Select an employee"}</p>
        ) : line.limit !== null ? (
          <>
            <Row label="Limit" value={money(line.limit)} />
            <Row label="Ongoing" value={money(line.utilized)} />
            {line.existingOverLimit > 0 ? <Row label="Over-limit exposure" value={money(line.existingOverLimit)} tone="warning" /> : null}
            <div className="mt-1 flex items-baseline justify-between gap-2 border-t border-darknavy/10 pt-1.5">
              <span className="font-bold text-darknavy">Available</span>
              <span className={`font-semibold tabular-nums ${line.available ? "text-emerald-700" : "text-coralpink"}`}>
                {money(line.available ?? 0)}
              </span>
            </div>
          </>
        ) : (
          <p>No limit</p>
        )}
      </div>
    </div>
  );
}

function Row({ label, value, tone }: { label: string; value: string; tone?: "warning" }) {
  return (
    <p className="flex min-w-0 items-baseline justify-between gap-2">
      <span className={tone === "warning" ? "text-amber-800" : "text-darknavy"}>{label}</span>
      <span className={`tabular-nums ${tone === "warning" ? "font-semibold text-amber-800" : "text-darknavy"}`}>{value}</span>
    </p>
  );
}

/** One preview of the policy outcome; the submit dialog or inline error is the authoritative notice. */
function ExceededNotice({ summary, money }: { summary: Summary; money: (value: number) => string }) {
  if (!summary.isOverLimit) return null;
  const message = summary.isBlocking ? describeCashAdvanceLimitBlock(summary, money) : describeCashAdvanceLimitWarning(summary, money);
  const lines = [summary.employee, summary.type].filter((line) => line.exceeded && line.existingOverLimit > 0);
  return (
    <div
      role="status"
      className={`grid gap-1 rounded-md border px-3 py-2 text-xs ${summary.isBlocking ? "border-coralpink/30 bg-coralpink/5 text-coralpink" : "border-amber-500/40 bg-amber-50 text-amber-900"}`}
    >
      <p className="flex items-start gap-1.5">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>
          {message} Requested: {money(summary.requested)}.
        </span>
      </p>
      {lines.map((line) => (
        <p key={line.kind} className="pl-5">
          {line.kind === "EMPLOYEE" ? "Employee Limit" : "Cash Advance Type Limit"}: existing over-limit {money(line.existingOverLimit)} +
          this request {money(line.excess)} = projected {money(line.projectedOverLimit)}.
        </p>
      ))}
    </div>
  );
}
