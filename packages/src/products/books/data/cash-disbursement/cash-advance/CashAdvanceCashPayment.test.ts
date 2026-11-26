import assert from "node:assert/strict";
import test from "node:test";
import {
  createCashAdvancePaymentTypeOptions,
  isCashAdvanceCashPaymentMethod,
} from "@gr8books/frontend/products/books/data/cash-disbursement/cash-advance/CashAdvanceData";
import { getCashAdvanceCheckReleaseWarning } from "@gr8books/frontend/products/books/data/cash-disbursement/cash-advance/CashAdvanceVoucherSummaryData";
import type { PaymentTypeRecord } from "@gr8books/frontend/products/books/types/financial-maintenance/payment-type/PaymentTypeTypes";

const paymentType = (id: string, name: string, type: PaymentTypeRecord["type"], sortOrder = 10) =>
  ({ id, paymentType: name, type, status: "Active", sortOrder, description: "" }) as PaymentTypeRecord;
const paymentTypes = [paymentType("2", "Check", "Check", 20), paymentType("1", "Petty Cash", "Cash", 5), paymentType("3", "Bank Transfer", "Bank Transfer", 30)];

test("Cash is decided by the Payment Type classification, not its name", () => {
  assert.equal(isCashAdvanceCashPaymentMethod("Petty Cash", paymentTypes), true);
  assert.equal(isCashAdvanceCashPaymentMethod("petty cash", paymentTypes), true);
  assert.equal(isCashAdvanceCashPaymentMethod("Check", paymentTypes), false);
  assert.equal(isCashAdvanceCashPaymentMethod("Cash", paymentTypes), false, "no Payment Type named Cash exists, so it is not cash");
  assert.equal(isCashAdvanceCashPaymentMethod("", paymentTypes), false);
});

test("payment options list the real Cash Payment Types first, with no hard-coded Cash", () => {
  const options = createCashAdvancePaymentTypeOptions(paymentTypes, "Petty Cash");
  assert.deepEqual(
    options.map((option) => option.value),
    ["Petty Cash", "Check", "Bank Transfer"],
  );
});

test("a posted DV waiting for its checks shows the check release warning", () => {
  assert.equal(getCashAdvanceCheckReleaseWarning({ documents: [], awaitingCheckReleaseDocuments: [] }), null);
  const warning = getCashAdvanceCheckReleaseWarning({
    documents: [],
    awaitingCheckReleaseDocuments: [{ type: "DV", documentId: "41", number: "DV000041" }],
  });
  assert.match(warning ?? "", /Waiting for check release: DV000041/);
});
