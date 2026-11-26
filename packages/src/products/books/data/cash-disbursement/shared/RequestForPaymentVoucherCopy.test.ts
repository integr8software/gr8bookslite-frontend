import assert from "node:assert/strict";
import test from "node:test";
import { getRequestForPaymentVoucherCopyLines } from "@gr8books/frontend/products/books/data/cash-disbursement/shared/RequestForPaymentVoucherCopyData";
import type { RequestForPaymentVoucherCandidate } from "@gr8books/frontend/products/books/services/cash-disbursement/request-for-payment/RequestForPaymentVoucherSourceService";

const line = (overrides: Record<string, unknown>) => ({
  id: "101",
  lineNumber: 1,
  particulars: "Office supplies",
  supplierCode: "SUP-1",
  supplierName: "Supplier One",
  accountCode: "6010",
  accountTitle: "Supplies Expense",
  disbursementType: "Supplies",
  vatType: "V3",
  vatTypeId: 2,
  vatPercent: 12,
  vatAmount: 120,
  netOfVatAmount: 1000,
  atcId: 9,
  atcCode: "WC 158",
  atcTreatment: "Inclusive",
  atcRate: 2,
  atcAmount: 20,
  amount: 1120,
  grossAmount: 1120,
  netPayableAmount: 1100,
  availableAmount: 1100,
  ...overrides,
});

const request = (details: unknown[]) =>
  ({ id: "12", transactionNo: "RFP-0012", partyCode: "EMP-1", partyName: "Employee", details }) as unknown as RequestForPaymentVoucherCandidate;

test("copies each line's remaining balance with the RFP line reference", () => {
  const [copied] = getRequestForPaymentVoucherCopyLines(request([line({})]));
  // The RFP line travels as a typed id; the Ref ID is display text (the request number).
  assert.equal(copied.requestForPaymentDetailId, "101");
  assert.equal(copied.refId, "RFP-0012");
  assert.equal(copied.disburseAmount, 1100);
  assert.equal(copied.grossAmount, 1120);
  assert.equal(copied.accountCode, "6010");
  assert.equal(copied.atcTreatment, "Inclusive");
  assert.equal(copied.partyCode, "SUP-1");
});

test("scales gross, VAT and EWT to a partly paid line and skips paid lines", () => {
  const copied = getRequestForPaymentVoucherCopyLines(
    request([line({ availableAmount: 550 }), line({ id: "102", availableAmount: 0 })]),
  );
  assert.equal(copied.length, 1);
  assert.equal(copied[0].disburseAmount, 550);
  assert.equal(copied[0].grossAmount, 560);
  assert.equal(copied[0].vatAmount, 60);
  assert.equal(copied[0].atcAmount, 10);
});
