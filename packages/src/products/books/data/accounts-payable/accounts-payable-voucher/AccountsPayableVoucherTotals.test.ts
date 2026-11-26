import assert from "node:assert/strict";
import test from "node:test";
import { getAccountsPayableVoucherTotalsSummary } from "@gr8books/frontend/products/books/data/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherData";
import {
  AccountsPayableVoucherTotalsNetAmountLabel,
  AccountsPayableVoucherTotalsRowLabels,
} from "@gr8books/frontend/products/books/constants/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherConstants";

test("APV totals: Total = Invoice Total + VAT; Total Payable = Total - EWT", () => {
  assert.deepEqual(getAccountsPayableVoucherTotalsSummary({ netAmount: 1000, vatAmount: 120, atcAmount: 10 }), {
    invoiceAmount: 1000,
    vatAmount: 120,
    total: 1120,
    withholdingAmount: 10,
    netAmount: 1110,
  });
});

test("APV totals use the agreed labels", () => {
  assert.deepEqual(Object.values(AccountsPayableVoucherTotalsRowLabels), ["Invoice Total", "Value Added Tax", "Total", "Less: Expanded Withholding Tax"]);
  assert.equal(AccountsPayableVoucherTotalsNetAmountLabel, "Total Payable");
});
