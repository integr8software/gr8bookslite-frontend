import type {
  CashAdvanceEmployeeLimitBalances,
  CashAdvanceLimitBalance,
  CashAdvanceLimitEvaluation,
  CashAdvanceLimitKind,
  CashAdvanceLimitLine,
  CashAdvanceLimitResult,
  CashAdvanceLimitSummary,
} from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceLimitTypes";

/**
 * Pure mirror of the backend limit rules (`cash-advance-limit.util.ts`) for the form's live
 * summary. The backend repeats the evaluation inside the submission transaction and is final.
 * Amounts are handled in centavos to avoid floating-point drift.
 */

const toCents = (value: number) => Math.round((value + Number.EPSILON) * 100);
const fromCents = (value: number) => value / 100;

function parseAmount(value: string | null | undefined): number | null {
  if (value === null || value === undefined) return null;
  const normalized = value.replaceAll(",", "").trim();
  if (!normalized) return null;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

/** Converts a transaction-currency amount to base currency with the document exchange rate. */
export function toCashAdvanceBaseAmount(amount: string, exchangeRate: string) {
  const rate = parseAmount(exchangeRate);
  return fromCents(toCents((parseAmount(amount) ?? 0) * (rate && rate > 0 ? rate : 1)));
}

export function evaluateCashAdvanceLimitLine(
  kind: CashAdvanceLimitKind,
  label: string,
  balance: CashAdvanceLimitBalance,
  requested: number,
): CashAdvanceLimitLine {
  const limit = parseAmount(balance.limit);
  const utilized = parseAmount(balance.utilized) ?? 0;
  if (limit === null) {
    return {
      kind,
      label,
      limit: null,
      utilized,
      available: null,
      existingOverLimit: 0,
      remainingAfter: null,
      excess: 0,
      projectedOverLimit: 0,
      exceeded: false,
    };
  }
  const remainingCents = toCents(limit) - toCents(utilized);
  const remainingAfterCents = remainingCents - toCents(requested);
  const exposureCents = Math.max(0, -remainingAfterCents);
  const excessCents = Math.min(toCents(requested), exposureCents);
  return {
    kind,
    label,
    limit,
    utilized,
    available: fromCents(Math.max(0, remainingCents)),
    existingOverLimit: fromCents(Math.max(0, -remainingCents)),
    remainingAfter: fromCents(remainingAfterCents),
    excess: fromCents(excessCents),
    projectedOverLimit: fromCents(exposureCents),
    exceeded: excessCents > 0,
  };
}

export function buildCashAdvanceLimitSummary(
  balances: CashAdvanceEmployeeLimitBalances,
  amount: string,
  exchangeRate: string,
): CashAdvanceLimitSummary {
  const requested = toCashAdvanceBaseAmount(amount, exchangeRate);
  const employee = evaluateCashAdvanceLimitLine("EMPLOYEE", "Employee Limit", balances.employee, requested);
  const type = evaluateCashAdvanceLimitLine("TYPE", "Cash Advance Type Limit", balances.type, requested);
  const result: CashAdvanceLimitResult =
    employee.exceeded && type.exceeded
      ? "EXCEEDS_BOTH"
      : employee.exceeded
        ? "EXCEEDS_EMPLOYEE"
        : type.exceeded
          ? "EXCEEDS_TYPE"
          : employee.limit === null && type.limit === null
            ? "NO_LIMIT"
            : "WITHIN_LIMITS";
  const isOverLimit = employee.exceeded || type.exceeded;
  return {
    currencyCode: balances.baseCurrencyCode,
    requested,
    employee,
    type,
    typeName: balances.type.cashAdvanceTypeName,
    totalOngoing: parseAmount(balances.employee.utilized) ?? 0,
    // Taken from the backend so the form never re-derives the business value.
    maximumAvailable: parseAmount(balances.maximumAvailable),
    restrictingLimit: balances.restrictingLimit,
    result,
    overLimitSubmission: balances.overLimitSubmission,
    isOverLimit,
    isBlocking: isOverLimit && balances.overLimitSubmission === "BLOCK",
    requiresAcknowledgement: isOverLimit && balances.overLimitSubmission === "ALLOW_WITH_WARNING",
  };
}

export const CashAdvanceLimitResultLabels: Record<CashAdvanceLimitResult, string> = {
  WITHIN_LIMITS: "Within limits",
  EXCEEDS_EMPLOYEE: "Exceeds employee limit",
  EXCEEDS_TYPE: "Exceeds type limit",
  EXCEEDS_BOTH: "Exceeds both limits",
  NO_LIMIT: "No limit configured",
};

type ViolationSource = {
  employee: { exceeded: boolean; excess: number | string };
  type: { exceeded: boolean; excess: number | string };
  typeName: string | null;
};

function violationPhrases(source: ViolationSource, formatMoney: (value: number) => string) {
  return [
    source.employee.exceeded ? `the Employee Limit by ${formatMoney(Number(source.employee.excess))}` : null,
    source.type.exceeded ? `the Cash Advance Type Limit by ${formatMoney(Number(source.type.excess))}` : null,
  ].filter((phrase): phrase is string => phrase !== null);
}

/** Same wording as the backend; each exceeded limit keeps its own excess, never summed. */
export function describeCashAdvanceLimitBlock(source: ViolationSource, formatMoney: (value: number) => string) {
  return `Submission blocked. The requested amount exceeds ${violationPhrases(source, formatMoney).join(" and ")}.`;
}

/** Short inline message for the Cash Advance Amount field; the Limit Information panel carries the full explanation. */
export function describeCashAdvanceLimitFieldError(source: ViolationSource) {
  if (source.employee.exceeded && source.type.exceeded) return "Exceeds both limits.";
  return source.employee.exceeded ? "Exceeds the Employee Limit." : "Exceeds the Cash Advance Type Limit.";
}

export function describeCashAdvanceLimitWarning(source: ViolationSource, formatMoney: (value: number) => string) {
  return `Warning: This request exceeds ${violationPhrases(source, formatMoney).join(" and ")}. Submission is permitted under company policy and will be flagged for approval.`;
}

/** Adapts a persisted submission evaluation for the shared message helpers. */
export function toCashAdvanceLimitViolationSource(evaluation: CashAdvanceLimitEvaluation): ViolationSource {
  return { employee: evaluation.employee, type: evaluation.type, typeName: evaluation.type.cashAdvanceTypeName };
}

export const CashAdvanceRestrictingLimitLabels = {
  EMPLOYEE: "Restricted by the Employee Limit",
  TYPE: "Restricted by the Cash Advance Type Limit",
  BOTH: "Both limits allow the same amount",
} as const;
