import { SaveCashAdvanceSettingsDtoOverLimitSubmission } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";
import { createCashAdvanceLimitSummaryFromEvaluation } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-advance/CashAdvanceLimitData";
import type { CashAdvanceLimitEvaluation } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceLimitTypes";
import {
  CashAdvanceLimitStatusChip,
  CashAdvanceLimitSummary,
} from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-advance/action/CashAdvanceLimitSummary";

/**
 * Limit evaluation recorded when the Cash Advance was submitted, in the same layout as the
 * Add/Edit form (no nested cards). Stays visible to approvers after reopening the record; a
 * flagged evaluation means it was submitted above a limit.
 */
export function CashAdvanceLimitExceptionPanel({
  evaluation,
  showStatus = false,
}: {
  evaluation: CashAdvanceLimitEvaluation;
  /** Show the status chip inline; the view page shows it in the section header instead. */
  showStatus?: boolean;
}) {
  const summary = createCashAdvanceLimitSummaryFromEvaluation(evaluation);

  return (
    <section aria-label="Cash Advance limit check at submission" className="grid min-w-0 gap-3">
      {showStatus ? (
        <div className="flex justify-end">
          <CashAdvanceLimitStatusChip summary={summary} />
        </div>
      ) : null}
      <CashAdvanceLimitSummary summary={summary} hasCashAdvanceType={Boolean(evaluation.type.cashAdvanceTypeId)} />
      <p className="text-xs text-darknavy/60">
        {evaluation.flagged ? "Submitted above limit. " : ""}
        Checked at submission on {new Date(evaluation.evaluatedAt).toLocaleString()} · Requested {formatAmount(summary.requested)} (
        {evaluation.baseCurrencyCode}) · Policy:{" "}
        {evaluation.overLimitSubmission === SaveCashAdvanceSettingsDtoOverLimitSubmission.ALLOW_WITH_WARNING ? "allow submission with warning" : "do not allow submission above limit"}.
      </p>
    </section>
  );
}

/** Status chip for a stored evaluation, for the Limit Information section header. */
export function CashAdvanceLimitEvaluationStatusChip({ evaluation }: { evaluation: CashAdvanceLimitEvaluation }) {
  return <CashAdvanceLimitStatusChip summary={createCashAdvanceLimitSummaryFromEvaluation(evaluation)} />;
}
