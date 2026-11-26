import assert from "node:assert/strict";
import test from "node:test";
import { validateRequestForPaymentForm } from "@gr8books/frontend/products/books/validations/cash-disbursement/request-for-payment/RequestForPaymentValidation";
import type { RequestForPaymentFormValues } from "@gr8books/frontend/products/books/types/cash-disbursement/request-for-payment/RequestForPaymentTypes";
import {
  formatTransactionDisplayDateTime,
  fromManilaDateTimeInputValue,
  toManilaDateTimeInputValue,
  toManilaStartOfDayIso,
} from "@gr8books/frontend/shared/utils/date.util";

function dateNeededError(documentDate: string, dateNeeded: string) {
  const values = { documentDate, dateNeeded, items: [] } as unknown as RequestForPaymentFormValues;
  return validateRequestForPaymentForm(values).dateNeeded;
}

test("Date Needed early on the RFP Date is accepted (07:00 Manila is 23:00 UTC the day before)", () => {
  assert.equal(dateNeededError("2026-11-25", "2026-11-24T23:00:00.000Z"), undefined);
});

test("Date Needed on the day before the RFP Date is rejected", () => {
  assert.equal(dateNeededError("2026-11-25", "2026-11-24T15:59:00.000Z"), "Date Needed cannot be earlier than Document Date.");
});

test("a legacy date-only Date Needed still validates", () => {
  assert.equal(dateNeededError("2026-11-25", "2026-11-25"), undefined);
});

test("Manila date-time conversions round-trip through the datetime-local value", () => {
  assert.equal(toManilaStartOfDayIso("2026-11-25"), "2026-11-24T16:00:00.000Z");
  assert.equal(fromManilaDateTimeInputValue("2026-11-25T17:00"), "2026-11-25T09:00:00.000Z");
  assert.equal(toManilaDateTimeInputValue("2026-11-25T09:00:00.000Z"), "2026-11-25T17:00");
  assert.equal(formatTransactionDisplayDateTime("2026-11-25T09:00:00.000Z"), "25 Nov 2026, 17:00");
});

test("the Overview shows Date Needed with AM/PM", () => {
  assert.equal(formatTransactionDisplayDateTime("2026-11-25T09:00:00.000Z", { hour12: true }), "25 Nov 2026, 05:00 PM");
  assert.equal(formatTransactionDisplayDateTime("2026-11-24T16:00:00.000Z", { hour12: true }), "25 Nov 2026, 12:00 AM");
  assert.equal(formatTransactionDisplayDateTime("2026-11-25T04:30:00.000Z", { hour12: true }), "25 Nov 2026, 12:30 PM");
});
