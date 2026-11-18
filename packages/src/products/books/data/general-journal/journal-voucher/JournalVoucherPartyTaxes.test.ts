import assert from "node:assert/strict";
import test from "node:test";
import { normalizeJournalVoucherPartyTaxes } from "@gr8books/frontend/products/books/data/general-journal/journal-voucher/JournalVoucherData";
import type { JournalVoucherLookupTax, JournalVoucherSourceDetail } from "@gr8books/frontend/products/books/types/general-journal/journal-voucher/JournalVoucherTypes";

const taxCodes = [
  { id: "1", sourceKey: "VAT12", taxCode: "V12", taxType: "INPUT VAT", taxRate: 12, status: "ACTIVE" },
  { id: "2", sourceKey: "OVAT12", taxCode: "OV12", taxType: "OUTPUT VAT", taxRate: 12, status: "ACTIVE" },
] as unknown as JournalVoucherLookupTax[];
const vendor = { partyTypes: ["VENDOR"], defaultPurchaseInputVatTaxSourceKey: "VAT12" };
const detail = (patch: Partial<JournalVoucherSourceDetail>) => ({ maintenanceTypeSource: "DISBURSEMENT", vatType: "", atc: "", ...patch }) as JournalVoucherSourceDetail;

test("selecting a vendor fills its default Input VAT", () => {
  const result = normalizeJournalVoucherPartyTaxes(detail({ partyName: "Supplier" }), taxCodes, vendor, true);
  assert.equal(result.vatType, "VAT12");
  assert.equal(result.vatPercent, 12);
});

test("clearing the party clears the VAT default", () => {
  const result = normalizeJournalVoucherPartyTaxes(detail({ partyName: "", vatType: "VAT12" }), taxCodes, undefined, true);
  assert.equal(result.vatType, "");
});

test("without a party change the selected VAT is kept", () => {
  const result = normalizeJournalVoucherPartyTaxes(detail({ partyName: "Supplier", vatType: "VAT12" }), taxCodes, { ...vendor, defaultPurchaseInputVatTaxSourceKey: "" }, false);
  assert.equal(result.vatType, "VAT12");
});
