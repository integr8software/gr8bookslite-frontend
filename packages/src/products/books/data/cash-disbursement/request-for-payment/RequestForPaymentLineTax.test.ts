import assert from "node:assert/strict";
import test from "node:test";
import { getRequestForPaymentLineSupplierAutoFill } from "@gr8books/frontend/products/books/data/cash-disbursement/request-for-payment/RequestForPaymentLineTaxData";
import type { PartyInformationRecord } from "@gr8books/frontend/products/books/types/party-management/PartyManagementTypes";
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
const options = {
  taxCodes,
  vatOptions: [{ label: "V3", name: "V3", value: "V3" }],
  ewtOptions: [{ label: "WC 158", name: "WC 158", value: "WC 158" }],
  responsibilityCenters: [],
};
const row = { amount: "1,120.00", responsibilityCenterCode: "", responsibilityCenterName: "" };

const vendorOption = (defaultTaxTreatment?: string) => ({
  label: "SUP-1",
  name: "Supplier One",
  value: "SUP-1",
  partyId: "5",
  defaultPurchaseInputVatTaxSourceKey: "PH-TAX-0002",
  defaultPurchaseEwtTaxSourceKey: "PH-TAX-0009",
  defaultTaxTreatment,
});

test("uses the vendor's Gross Up treatment when an EWT code resolves", () => {
  const result = getRequestForPaymentLineSupplierAutoFill(vendorOption("Gross Up"), row, options);
  assert.equal(result.vatType, "V3");
  assert.equal(result.atcCode, "WC 158");
  assert.equal(result.atcTreatment, "Gross Up");
});

test("falls back to Inclusive when the vendor treatment is None but an EWT code exists", () => {
  const result = getRequestForPaymentLineSupplierAutoFill(vendorOption("None"), row, options);
  assert.equal(result.atcCode, "WC 158");
  assert.equal(result.atcTreatment, "Inclusive");
});

test("sets None and no EWT code when the vendor has no EWT default", () => {
  const result = getRequestForPaymentLineSupplierAutoFill(
    { label: "SUP-2", name: "Supplier Two", value: "SUP-2", defaultTaxTreatment: "Gross Up" },
    row,
    options,
  );
  assert.equal(result.atcCode, "");
  assert.equal(result.atcTreatment, "None");
});

test("a vendor created from the row fills VAT Type, EWT Code and EWT Treatment", () => {
  const record = {
    id: "7",
    partyCodeNo: "SUP-3",
    partyName: "Supplier Three",
    defaultPurchaseInputVatTaxSourceKey: "PH-TAX-0002",
    defaultPurchaseEwtTaxSourceKey: "PH-TAX-0009",
    defaultTaxTreatment: "Inclusive",
  } as unknown as PartyInformationRecord;
  const result = getRequestForPaymentLineSupplierAutoFill(record, row, options);
  assert.equal(result.supplierCode, "SUP-3");
  assert.equal(result.vatType, "V3");
  assert.equal(result.atcCode, "WC 158");
  assert.equal(result.atcTreatment, "Inclusive");
});
