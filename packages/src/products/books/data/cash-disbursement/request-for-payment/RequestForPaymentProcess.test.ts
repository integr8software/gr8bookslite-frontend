import assert from "node:assert/strict";
import test from "node:test";
import {
  createRequestForPaymentTrackerSteps,
  getRequestForPaymentAllowedVoucherTypes,
} from "@gr8books/frontend/products/books/data/cash-disbursement/request-for-payment/RequestForPaymentProcessData";

const addLinks = { CV: "/cv/add", DV: "/dv/add" };

test("a cash request without partial payments goes to a Cash Voucher only", () => {
  const allowed = getRequestForPaymentAllowedVoucherTypes({ allowPartialPayments: false, paymentClassification: "Cash" });
  assert.deepEqual(allowed, ["CV"]);
  const [, payment] = createRequestForPaymentTrackerSteps({ documentNo: "RFP-1", allowedVoucherTypes: allowed, addLinks });
  assert.equal(payment.code, "CV");
  assert.equal(payment.choices, undefined);
});

test("any other payment method goes to a Disbursement Voucher only", () => {
  assert.deepEqual(getRequestForPaymentAllowedVoucherTypes({ allowPartialPayments: false, paymentClassification: "Check" }), ["DV"]);
});

test("no payment method, or partial payments, lets the user choose CV or DV", () => {
  assert.deepEqual(getRequestForPaymentAllowedVoucherTypes({ allowPartialPayments: false, paymentClassification: null }), ["CV", "DV"]);
  const allowed = getRequestForPaymentAllowedVoucherTypes({ allowPartialPayments: true, paymentClassification: "Cash" });
  assert.deepEqual(allowed, ["CV", "DV"]);
  const [, payment] = createRequestForPaymentTrackerSteps({ documentNo: "RFP-1", allowedVoucherTypes: allowed, addLinks });
  assert.equal(payment.code, "PAY");
  assert.deepEqual(
    payment.choices?.map((choice) => choice.code),
    ["CV", "DV"],
  );
});

test("a fully paid request offers no further voucher", () => {
  const [, payment] = createRequestForPaymentTrackerSteps({
    documentNo: "RFP-1",
    allowedVoucherTypes: ["CV", "DV"],
    addLinks,
    record: { id: "1", status: "Approved", amount: 500, balanceAmount: 0 },
  });
  assert.equal(payment.documentNo, "Fully paid");
  assert.equal(payment.choices, undefined);
  assert.equal(payment.href, undefined);
});
