import assert from "node:assert/strict";
import test from "node:test";
import {
  buildCashAdvanceLimitSummary,
  describeCashAdvanceLimitBlock,
  describeCashAdvanceLimitWarning,
  toCashAdvanceBaseAmount,
} from "@gr8books/frontend/products/books/data/cash-disbursement/cash-advance/CashAdvanceLimitData";
import type { CashAdvanceEmployeeLimitBalances } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceLimitTypes";

const peso = (value: number) => `₱${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function balances(
  employee: [string | null, string],
  type: [string | null, string],
  overLimitSubmission: CashAdvanceEmployeeLimitBalances["overLimitSubmission"] = "BLOCK",
  capacity: Pick<CashAdvanceEmployeeLimitBalances, "maximumAvailable" | "restrictingLimit"> = {
    maximumAvailable: null,
    restrictingLimit: null,
  },
): CashAdvanceEmployeeLimitBalances {
  const balance = ([limit, utilized]: [string | null, string]) => ({
    limit,
    utilized,
    remaining: limit === null ? null : (Number(limit) - Number(utilized)).toFixed(2),
    available: limit === null ? null : Math.max(0, Number(limit) - Number(utilized)).toFixed(2),
    existingOverLimit: limit === null ? "0.00" : Math.max(0, Number(utilized) - Number(limit)).toFixed(2),
  });
  return {
    partyCode: "EMP-1",
    baseCurrencyCode: "PHP",
    employee: balance(employee),
    type: { ...balance(type), cashAdvanceTypeId: "4", cashAdvanceTypeName: "Travel" },
    ...capacity,
    overLimitSubmission,
    hasActiveAdvance: true,
  };
}

test("reports both limits separately (business example: request 5,000)", () => {
  const summary = buildCashAdvanceLimitSummary(balances(["10000", "6000"], ["5000", "4000"]), "5,000", "1");
  assert.equal(summary.result, "EXCEEDS_BOTH");
  assert.equal(summary.employee.available, 4000);
  assert.equal(summary.employee.excess, 1000);
  assert.equal(summary.type.available, 1000);
  assert.equal(summary.type.excess, 4000);
  assert.equal(summary.isBlocking, true);
});

test("an amount exactly equal to the available balance is within limits", () => {
  assert.equal(buildCashAdvanceLimitSummary(balances(["5000", "4000"], ["3000", "2000"]), "1000", "1").result, "WITHIN_LIMITS");
});

test("a missing limit is never treated as zero", () => {
  const summary = buildCashAdvanceLimitSummary(balances([null, "100"], [null, "100"]), "99999", "1");
  assert.equal(summary.result, "NO_LIMIT");
  assert.equal(summary.isOverLimit, false);
});

test("a configured zero limit is enforced", () => {
  assert.equal(buildCashAdvanceLimitSummary(balances(["0", "0"], [null, "0"]), "0.01", "1").result, "EXCEEDS_EMPLOYEE");
});

test("allow-with-warning requires acknowledgement instead of blocking", () => {
  const summary = buildCashAdvanceLimitSummary(balances(["100000", "95000"], [null, "0"], "ALLOW_WITH_WARNING"), "8000", "1");
  assert.equal(summary.isBlocking, false);
  assert.equal(summary.requiresAcknowledgement, true);
});

test("compares foreign-currency requests in base currency with centavo rounding", () => {
  assert.equal(toCashAdvanceBaseAmount("100", "56.123456"), 5612.35);
  assert.equal(toCashAdvanceBaseAmount("0.1", "0.2"), 0.02);
  assert.equal(toCashAdvanceBaseAmount("250", ""), 250);
});

test("keeps already-over balances signed while capping the request excess", () => {
  const summary = buildCashAdvanceLimitSummary(balances(["10000", "12000"], [null, "0"]), "1000", "1");
  assert.equal(summary.employee.available, 0);
  assert.equal(summary.employee.remainingAfter, -3000);
  assert.equal(summary.employee.excess, 1000);
});

test("messages name each exceeded limit with its own excess", () => {
  const summary = buildCashAdvanceLimitSummary(balances(["100000", "95000"], [null, "0"]), "8000", "1");
  assert.equal(
    describeCashAdvanceLimitBlock({ ...summary, typeName: summary.typeName }, peso),
    "Submission blocked. The requested amount exceeds the Employee Limit by ₱3,000.00.",
  );
  assert.equal(
    describeCashAdvanceLimitWarning({ ...summary, typeName: summary.typeName }, peso),
    "Warning: This request exceeds the Employee Limit by ₱3,000.00. Submission is permitted under company policy and will be flagged for approval.",
  );
  const both = buildCashAdvanceLimitSummary(balances(["10000", "6000"], ["5000", "4000"]), "5000", "1");
  const message = describeCashAdvanceLimitBlock({ ...both, typeName: both.typeName }, peso);
  assert.equal(
    message,
    "Submission blocked. The requested amount exceeds the Employee Limit by ₱1,000.00 and the Cash Advance Type Limit by ₱4,000.00.",
  );
});

test("existing over-limit exposure is kept separate from the request excess and the projected total", () => {
  const summary = buildCashAdvanceLimitSummary(balances([null, "0"], ["5000", "5500"]), "1000", "1");
  assert.equal(summary.type.available, 0);
  assert.equal(summary.type.existingOverLimit, 500);
  assert.equal(summary.type.excess, 1000);
  assert.equal(summary.type.projectedOverLimit, 1500);
});

test("maximum available and restricting limit come from the backend; total ongoing is the employee utilization", () => {
  const summary = buildCashAdvanceLimitSummary(
    balances(["25000", "13000"], ["10000", "6000"], "BLOCK", { maximumAvailable: "4000.00", restrictingLimit: "TYPE" }),
    "",
    "1",
  );
  assert.equal(summary.maximumAvailable, 4000);
  assert.equal(summary.restrictingLimit, "TYPE");
  assert.equal(summary.totalOngoing, 13000);
  assert.equal(buildCashAdvanceLimitSummary(balances([null, "13000"], [null, "0"]), "", "1").maximumAvailable, null);
});

test("a request exactly equal to the maximum available passes; zero available blocks any amount", () => {
  assert.equal(buildCashAdvanceLimitSummary(balances(["25000", "13000"], ["10000", "6000"]), "4000", "1").isOverLimit, false);
  assert.equal(buildCashAdvanceLimitSummary(balances(["5000", "5000"], [null, "0"]), "0.01", "1").isBlocking, true);
});
