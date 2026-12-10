import type { CashAdvanceLimitEvaluationDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type { CashAdvanceOverLimitSubmission } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceSettingsTypes";

export type CashAdvanceLimitKind = "EMPLOYEE" | "TYPE";
export type CashAdvanceLimitResult = "WITHIN_LIMITS" | "EXCEEDS_EMPLOYEE" | "EXCEEDS_TYPE" | "EXCEEDS_BOTH" | "NO_LIMIT";

/** One limit as returned by the employee balances endpoint (base currency, 2-dp strings). */
export type CashAdvanceLimitBalance = {
  limit: string | null;
  utilized: string;
  /** Signed limit less utilized; negative when already over the limit. */
  remaining: string | null;
  available: string | null;
  /** Over-limit exposure that already exists before this request. */
  existingOverLimit: string;
};

export type CashAdvanceRestrictingLimit = "EMPLOYEE" | "TYPE" | "BOTH";

/** Backend balances for the accountable employee and the selected Cash Advance Type. */
export type CashAdvanceEmployeeLimitBalances = {
  partyCode: string;
  baseCurrencyCode: string;
  employee: CashAdvanceLimitBalance;
  type: CashAdvanceLimitBalance & { cashAdvanceTypeId: string | null; cashAdvanceTypeName: string | null };
  /** Lower available balance of the configured limits (backend); null when no limit is configured. */
  maximumAvailable: string | null;
  restrictingLimit: CashAdvanceRestrictingLimit | null;
  overLimitSubmission: CashAdvanceOverLimitSubmission;
  hasActiveAdvance: boolean;
};

/** One limit evaluated against the current request, in base currency. */
export type CashAdvanceLimitLine = {
  kind: CashAdvanceLimitKind;
  label: string;
  limit: number | null;
  utilized: number;
  available: number | null;
  /** Exposure above the limit before this request. */
  existingOverLimit: number;
  remainingAfter: number | null;
  /** Portion of this request above the limit. */
  excess: number;
  /** Total exposure above the limit after this request. */
  projectedOverLimit: number;
  exceeded: boolean;
};

/** Live evaluation shown in the form before submission. The backend repeats it on submit. */
export type CashAdvanceLimitSummary = {
  currencyCode: string;
  requested: number;
  employee: CashAdvanceLimitLine;
  type: CashAdvanceLimitLine;
  typeName: string | null;
  /** Employee ongoing advances across all types; shown when no limit is configured. */
  totalOngoing: number;
  maximumAvailable: number | null;
  restrictingLimit: CashAdvanceRestrictingLimit | null;
  result: CashAdvanceLimitResult;
  overLimitSubmission: CashAdvanceOverLimitSubmission;
  isOverLimit: boolean;
  /** Over limit under the "Do not allow submission above limit" policy. */
  isBlocking: boolean;
  /** Over limit under the "Allow submission with warning" policy. */
  requiresAcknowledgement: boolean;
};

/** Evaluation persisted at submission, shown to approvers. */
export type CashAdvanceLimitEvaluation = CashAdvanceLimitEvaluationDto;
