import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import { CashAdvanceLimitResultLabels } from "@gr8books/frontend/products/books/data/cash-disbursement/cash-advance/CashAdvanceLimitData";
import type { CashAdvanceLimitEvaluation } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceLimitTypes";

/**
 * Limit evaluation recorded when the Cash Advance was submitted. Stays visible to approvers
 * after reopening the record; a flagged evaluation means it was submitted above a limit.
 */
export function CashAdvanceLimitExceptionPanel({ evaluation }: { evaluation: CashAdvanceLimitEvaluation }) {
  const money = (value: string | null) => (value === null ? "No limit" : formatCurrency(Number(value), evaluation.baseCurrencyCode));
  const lines = [
    { title: "Employee Limit", subtitle: "All Cash Advance Types", check: evaluation.employee },
    { title: "Cash Advance Type Limit", subtitle: evaluation.type.cashAdvanceTypeName, check: evaluation.type },
  ];

  return (
    <section
      aria-label="Cash Advance limit check at submission"
      className={`grid min-w-0 gap-2 rounded-md border p-3 text-xs ${evaluation.flagged ? "border-amber-500/50 bg-amber-50" : "border-darknavy/15 bg-white"}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-semibold text-darknavy">
          {evaluation.flagged ? "Limit exception — submitted above limit" : "Limit check at submission"}
        </h4>
        <span className="text-darknavy/60">
          {CashAdvanceLimitResultLabels[evaluation.result]} · {new Date(evaluation.evaluatedAt).toLocaleString()}
        </span>
      </div>
      <div className="grid gap-2 md:grid-cols-2">
        {lines.map(({ title, subtitle, check }) => {
          // Evaluations saved before existingOverLimit existed derive it from the signed remaining.
          const existingOverLimit = Number(check.existingOverLimit ?? Math.max(0, -Number(check.remaining ?? 0)));
          return (
            <div key={title} className="grid gap-0.5 rounded border border-darknavy/10 bg-white p-2">
              <p className="font-semibold text-darknavy">{title}</p>
              {subtitle ? <p className="truncate text-darknavy/55">{subtitle}</p> : null}
              {check.limit === null ? (
                <p className="text-darknavy/60">No limit</p>
              ) : (
                <>
                  <p className="flex justify-between gap-2">
                    <span className="text-darknavy/65">Limit</span>
                    <span className="tabular-nums">{money(check.limit)}</span>
                  </p>
                  <p className="flex justify-between gap-2">
                    <span className="text-darknavy/65">Ongoing</span>
                    <span className="tabular-nums">{money(check.utilized)}</span>
                  </p>
                  <p className="flex justify-between gap-2">
                    <span className="text-darknavy/65">Available</span>
                    <span className="tabular-nums">{money(check.available)}</span>
                  </p>
                  {existingOverLimit > 0 ? (
                    <p className="flex justify-between gap-2 text-amber-800">
                      <span>Existing over-limit</span>
                      <span className="tabular-nums">{money(existingOverLimit.toFixed(2))}</span>
                    </p>
                  ) : null}
                  {check.exceeded ? (
                    <p className="flex justify-between gap-2 font-semibold text-coralpink">
                      <span>Excess from this request</span>
                      <span className="tabular-nums">{money(check.excess)}</span>
                    </p>
                  ) : null}
                </>
              )}
            </div>
          );
        })}
      </div>
      <p className="text-darknavy/60">
        Requested {money(evaluation.requested)} ({evaluation.baseCurrencyCode}). Policy at submission:{" "}
        {evaluation.overLimitSubmission === "ALLOW_WITH_WARNING" ? "allow submission with warning" : "do not allow submission above limit"}.
      </p>
    </section>
  );
}
