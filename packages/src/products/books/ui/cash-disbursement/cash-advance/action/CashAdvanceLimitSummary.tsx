import type { ReactNode } from "react";
import { AlertTriangle, CheckCircle2, Info, Layers, Loader2, UserRound } from "lucide-react";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import { ModuleInfoTooltip } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleInfoTooltip";
import {
  CashAdvanceLimitResultLabels,
  CashAdvanceRestrictingLimitLabels,
  describeCashAdvanceLimitBlock,
  describeCashAdvanceLimitWarning,
} from "@gr8books/frontend/products/books/data/cash-disbursement/cash-advance/CashAdvanceLimitData";
import type {
  CashAdvanceLimitLine,
  CashAdvanceLimitSummary as Summary,
} from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceLimitTypes";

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
  const money = (value: number) => formatCurrency(value, summary?.currencyCode ?? "PHP");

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
          <div className="grid min-w-0 gap-3 sm:grid-cols-2">
            <LimitCard
              icon={<UserRound className="h-4 w-4" aria-hidden="true" />}
              title="Employee Limit"
              subtitle="All Cash Advance Types"
              line={summary.employee}
              money={money}
            />
            <LimitCard
              icon={<Layers className="h-4 w-4" aria-hidden="true" />}
              title="Cash Advance Type Limit"
              subtitle={summary.typeName ?? undefined}
              line={summary.type}
              money={money}
              emptyText={hasCashAdvanceType ? undefined : "Select a Cash Advance Type"}
            />
          </div>

          {summary.maximumAvailable !== null ? (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-skyblue/10 px-3 py-2.5">
              <span className="flex min-w-0 flex-col">
                <span className="flex items-center gap-1.5 text-sm font-semibold text-darknavy">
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
              <span className="text-lg font-semibold tabular-nums text-darknavy">{money(summary.maximumAvailable)}</span>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-offwhite px-3 py-2.5">
              <span className="text-sm font-semibold text-darknavy">Total Ongoing Advances</span>
              <span className="text-base font-semibold tabular-nums text-darknavy">{money(summary.totalOngoing)}</span>
            </div>
          )}

          <ExceededNotice summary={summary} money={money} />
        </>
      )}
    </div>
  );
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
  subtitle,
  line,
  money,
  emptyText,
}: {
  icon: ReactNode;
  title: string;
  subtitle?: string;
  line: CashAdvanceLimitLine;
  money: (value: number) => string;
  emptyText?: string;
}) {
  const isConfigured = line.limit !== null && !emptyText;
  return (
    <div
      className={`grid min-w-0 content-start overflow-hidden rounded-md border ${line.exceeded ? "border-coralpink/40" : "border-darknavy/10"}`}
    >
      <div className="flex min-w-0 items-center gap-2 bg-offwhite px-3 py-2 text-darknavy">
        {icon}
        <span className="grid min-w-0">
          <span className="text-sm font-semibold">{title}</span>
          {subtitle ? (
            <span className="truncate text-[11px] text-darknavy/55" title={subtitle}>
              {subtitle}
            </span>
          ) : null}
        </span>
      </div>
      <div className="grid gap-1 px-3 py-2 text-sm">
        {emptyText ? (
          <p className="text-darknavy/60">{emptyText}</p>
        ) : isConfigured ? (
          <>
            <Row label="Limit" value={money(line.limit!)} />
            <Row label="Ongoing" value={money(line.utilized)} />
            {line.existingOverLimit > 0 ? <Row label="Over-limit exposure" value={money(line.existingOverLimit)} tone="warning" /> : null}
            <div className="mt-1 flex items-baseline justify-between gap-2 border-t border-darknavy/10 pt-1.5">
              <span className="font-semibold text-darknavy">Available</span>
              <span className={`font-semibold tabular-nums ${line.available ? "text-emerald-700" : "text-coralpink"}`}>
                {money(line.available ?? 0)}
              </span>
            </div>
          </>
        ) : (
          <p className="text-darknavy/60">No limit</p>
        )}
      </div>
    </div>
  );
}

function Row({ label, value, tone }: { label: string; value: string; tone?: "warning" }) {
  return (
    <p className="flex min-w-0 items-baseline justify-between gap-2">
      <span className={tone === "warning" ? "text-amber-800" : "text-darknavy/70"}>{label}</span>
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
