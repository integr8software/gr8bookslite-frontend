import assert from "node:assert/strict";
import test from "node:test";
import {
  DisbursementVoucherTotalsNetDisbursementLabel,
  DisbursementVoucherTotalsRowLabels,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";
import { getDisbursementVoucherTotalsSummary } from "@gr8books/frontend/products/books/data/cash-disbursement/disbursement-voucher/DisbursementVoucherData";

test("DV totals: Gross Amount = Net of VAT + VAT; Net Disbursement = Gross Amount - EWT", () => {
  assert.deepEqual(getDisbursementVoucherTotalsSummary({ netAmount: 1000, vatAmount: 120, atcAmount: 10 }), {
    netOfVat: 1000,
    vatAmount: 120,
    grossAmount: 1120,
    withholdingAmount: 10,
    netDisbursement: 1110,
  });
});

test("DV totals use the agreed labels in order", () => {
  assert.deepEqual(Object.values(DisbursementVoucherTotalsRowLabels), ["Net of Value Added Tax", "Value Added Tax", "Gross Amount", "Less: Expanded Withholding Tax"]);
  assert.equal(DisbursementVoucherTotalsNetDisbursementLabel, "Net Disbursement");
});
