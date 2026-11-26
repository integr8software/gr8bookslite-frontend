import assert from "node:assert/strict";
import test from "node:test";
import {
  getRequestForPaymentPartyHeaderDefaults,
  type RequestForPaymentPartyDefaultsContext,
} from "@gr8books/frontend/products/books/data/cash-disbursement/request-for-payment/RequestForPaymentPartyDefaultsData";
import type { RequestForPaymentFormValues } from "@gr8books/frontend/products/books/types/cash-disbursement/request-for-payment/RequestForPaymentTypes";

const context: RequestForPaymentPartyDefaultsContext = {
  paymentTypes: [
    { id: "1", paymentType: "Cash", type: "Cash", status: "Active", sortOrder: 5, description: "" },
    { id: "2", paymentType: "InstaPay", type: "Bank Transfer", status: "Active", sortOrder: 30, description: "" },
  ],
  banks: [{ id: "b1", accountNumber: "001-234", bankName: "BDO" }],
  responsibilityCenters: [
    { value: "RC-ADM", name: "Administration", id: "10" },
    { value: "RC-OPS", name: "Operations", id: "11" },
  ],
};

const blank = { responsibilityCenterCode: "", responsibilityCenter: "" } as RequestForPaymentFormValues;

test("fills payment method, terms and responsibility center from the party", () => {
  const result = getRequestForPaymentPartyHeaderDefaults(
    { defaultPaymentTypeId: "1", termId: 4, termName: "Net 30", defaultResponsibilityCenterId: "10", defaultResponsibilityCenterName: "Administration" },
    blank,
    context,
  );
  assert.equal(result.paymentTypeId, "1");
  assert.equal(result.paymentTypeName, "Cash");
  assert.equal(result.termId, "4");
  assert.equal(result.termName, "Net 30");
  assert.equal(result.responsibilityCenterCode, "RC-ADM");
  assert.equal(result.responsibilityCenter, "Administration");
  assert.equal(result.bankId, "");
});

test("fills From Bank, To Bank and To Account No. for a Bank Transfer default", () => {
  const result = getRequestForPaymentPartyHeaderDefaults(
    { defaultPaymentTypeId: "2", defaultBankAccountId: "b1", defaultBank: "BPI", defaultBankAccountNo: "999-111" },
    blank,
    context,
  );
  assert.equal(result.paymentTypeName, "InstaPay");
  assert.equal(result.bankId, "b1");
  assert.equal(result.bankAccountNo, "001-234");
  assert.equal(result.toBank, "BPI");
  assert.equal(result.toAccountNo, "999-111");
});

test("keeps a user-edited responsibility center", () => {
  const current = { ...blank, responsibilityCenterCode: "RC-OPS", responsibilityCenter: "Operations" };
  const result = getRequestForPaymentPartyHeaderDefaults(
    { defaultResponsibilityCenterId: "10" },
    current,
    { ...context, previousParty: { defaultResponsibilityCenterId: "12" } },
  );
  assert.equal(result.responsibilityCenterCode, undefined);
});

test("replaces a responsibility center that still holds the previous requestor's default", () => {
  const current = { ...blank, responsibilityCenterCode: "RC-OPS", responsibilityCenter: "Operations" };
  const result = getRequestForPaymentPartyHeaderDefaults(
    { defaultResponsibilityCenterId: "10" },
    current,
    { ...context, previousParty: { defaultResponsibilityCenterId: "11" } },
  );
  assert.equal(result.responsibilityCenterCode, "RC-ADM");
});

test("leaves payment method empty when the party has no default", () => {
  const result = getRequestForPaymentPartyHeaderDefaults({}, blank, context);
  assert.equal(result.paymentTypeId, "");
  assert.equal(result.paymentTypeName, "");
  assert.equal(result.termId, undefined);
});
