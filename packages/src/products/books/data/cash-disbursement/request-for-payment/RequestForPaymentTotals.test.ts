import assert from "node:assert/strict";
import test from "node:test";
import {
  RequestForPaymentDefaultVisibleItemColumnIds,
  RequestForPaymentItemColumnLabels,
  RequestForPaymentTotalsNetPayableLabel,
  RequestForPaymentTotalsRowOptions,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/request-for-payment/RequestForPaymentConstants";
import {
  calculateRequestForPaymentItemTaxFields,
  calculateRequestForPaymentTotals,
  createBlankRequestForPaymentItem,
  createRequestForPaymentReferenceRows,
  syncRequestForPaymentItemsWithPayee,
} from "@gr8books/frontend/products/books/data/cash-disbursement/request-for-payment/RequestForPaymentData";
import type { RequestForPaymentItem } from "@gr8books/frontend/products/books/types/cash-disbursement/request-for-payment/RequestForPaymentTypes";
import type { AlphanumericTaxCode } from "@gr8books/frontend/shared/types/tax/AlphanumericTaxCodeTypes";

const taxCodes: AlphanumericTaxCode[] = [
  {
    id: "2",
    sourceKey: "PH-TAX-0002",
    transactionType: "Purchases",
    taxType: "INPUT VAT",
    taxCode: "V3",
    taxDescription: "Services",
    taxRate: "12",
    taxAlias: null,
    atc: null,
    officialAtcCode: null,
    natureOfIncome: null,
  },
  {
    id: "4",
    sourceKey: "PH-TAX-0004",
    transactionType: "Purchases",
    taxType: "INPUT VAT",
    taxCode: "V2",
    taxDescription: "Zero-rated",
    taxRate: "0",
    taxAlias: null,
    atc: null,
    officialAtcCode: null,
    natureOfIncome: null,
  },
  {
    id: "9",
    sourceKey: "PH-TAX-0009",
    transactionType: "Purchases",
    taxType: "EWT",
    taxCode: "WC 158",
    taxDescription: "WC 158 | Goods",
    taxRate: "2",
    taxAlias: null,
    atc: "WC 158",
    officialAtcCode: "WC 158",
    natureOfIncome: null,
  },
];

function line(overrides: Partial<RequestForPaymentItem>): RequestForPaymentItem {
  const item = { ...createBlankRequestForPaymentItem({ partyCode: "SUP-001", partyName: "Supplier" }), ...overrides };
  return { ...item, ...calculateRequestForPaymentItemTaxFields(item, taxCodes) };
}

// These figures must equal the backend's calculateRequestForPaymentLineAmounts
// (gr8bookslite-backend request-for-payment.service.spec.ts) so saved totals match the screen.
test("RFP line: 12% VAT is backed out and EWT is withheld on the net of VAT", () => {
  const inclusive = line({ amount: "1,120.00", vatType: "V3", atcTreatment: "Inclusive", atcCode: "WC 158" });
  assert.equal(inclusive.grossAmount, "1,120.00");
  assert.equal(inclusive.vatAmount, "120.00");
  assert.equal(inclusive.netAmount, "1,000.00");
  assert.equal(inclusive.atcAmount, "20.00");
  assert.equal(inclusive.disburseAmount, "1,100.00");

  const grossUp = line({ amount: "1,100.00", vatType: "V3", atcTreatment: "Gross Up", atcCode: "WC 158" });
  assert.equal(grossUp.grossAmount, "1,120.00");
  assert.equal(grossUp.atcAmount, "20.00");
  assert.equal(grossUp.disburseAmount, "1,100.00");
});

test("RFP line: a zero-rated VAT code (V2) charges no VAT; its digit is not read as a rate", () => {
  const zeroRated = line({ amount: "1,000.00", vatType: "V2", atcTreatment: "Inclusive", atcCode: "WC 158" });
  assert.equal(zeroRated.vatPercent, "");
  assert.equal(zeroRated.vatAmount, "0.00");
  assert.equal(zeroRated.netAmount, "1,000.00");
  assert.equal(zeroRated.atcAmount, "20.00");
  assert.equal(zeroRated.disburseAmount, "980.00");
});

test("RFP line: an EWT treatment without an EWT code withholds nothing", () => {
  const noCode = line({ amount: "100.00", atcTreatment: "Inclusive", atcPercent: "10" });
  assert.equal(noCode.atcAmount, "0.00");
  assert.equal(noCode.disburseAmount, "100.00");
});

test("RFP totals: Net Amount Payable is the sum of line Net Amount Payable", () => {
  const totals = calculateRequestForPaymentTotals([
    line({ amount: "1,120.00", vatType: "V3", atcTreatment: "Inclusive", atcCode: "WC 158" }),
    line({ amount: "500.00" }),
  ]);
  assert.deepEqual(
    { gross: totals.grossAmount, net: totals.netAmount, vat: totals.vatAmount, ewt: totals.atcAmount, payable: totals.totalAmount },
    { gross: 1620, net: 1500, vat: 120, ewt: 20, payable: 1600 },
  );
});

test("RFP totals and item table use the PCV labels; Ref Type and Ref Number are not columns", () => {
  assert.deepEqual(RequestForPaymentTotalsRowOptions, ["Subtotal (Gross Amount)", "Net of Value Added Tax", "Input Value Added Tax", "Less: Expanded Withholding Tax"]);
  assert.equal(RequestForPaymentTotalsNetPayableLabel, "Net Amount Payable");
  assert.equal(RequestForPaymentItemColumnLabels.disburseAmount, "Net Amount Payable");
  assert.ok(!("refType" in RequestForPaymentItemColumnLabels));
  assert.ok(!("refNumber" in RequestForPaymentItemColumnLabels));
  assert.deepEqual(RequestForPaymentDefaultVisibleItemColumnIds.slice(0, 3), ["supplierName", "disbursementType", "amount"]);
});

test("RFP references come from copied source lines, one row per source document", () => {
  const copied = (detailId: string, amount: number) =>
    line({
      sourceModule: "PO",
      sourceRecordId: "12",
      sourceDetailId: detailId,
      sourceTransactionNoSnapshot: "PO-001",
      sourceAmountSnapshot: amount,
      date: "2026-11-25",
    });
  const rows = createRequestForPaymentReferenceRows([copied("1", 100), copied("2", 50), line({ particulars: "Manual line" })]);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].moduleRefNo, "PO-001");
  assert.equal(rows[0].sourceModule, "Purchase Order");
  assert.equal(rows[0].amount, "150.00");
  assert.ok(rows[0].href?.endsWith("/view/12"));
});

test("RFP lines follow the header payee unless a manual line chose another supplier", () => {
  const previous = { partyCode: "SUP-001", partyName: "Supplier" };
  const next = { partyCode: "SUP-002", partyName: "Other Supplier" };
  const [onHeader, chosen, copied] = syncRequestForPaymentItemsWithPayee(
    [line({}), line({ supplierCode: "SUP-777", supplierName: "Chosen" }), line({ sourceModule: "APV", supplierCode: "X", supplierName: "Y" })],
    previous,
    next,
  );
  assert.equal(onHeader.supplierCode, "SUP-002");
  assert.equal(chosen.supplierCode, "SUP-777");
  assert.equal(copied.supplierCode, "SUP-002");
});
