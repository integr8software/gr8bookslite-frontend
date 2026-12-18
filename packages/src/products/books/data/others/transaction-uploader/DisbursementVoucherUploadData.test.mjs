import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import test from "node:test";

const sourceRoot = join(dirname(fileURLToPath(import.meta.url)), "../../../../..");
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@gr8books/frontend/")) {
      return nextResolve(pathToFileURL(join(sourceRoot, specifier.slice("@gr8books/frontend/".length) + ".ts")).href, context);
    }
    return nextResolve(specifier, context);
  },
});

const { completeCashVoucherUpload, completeDisbursementVoucherUpload, getDisbursementVoucherUploadMatches, getVoucherUploadReviewValue } = await import("./DisbursementVoucherUploadData.ts");
const { createVoucherImportedDetail } = await import("../../transactions/imports/VoucherImportedDetailData.ts");

const expenseAccount = { role: "EXPENSE", status: "ACTIVE", chartAccountId: "9", accountCode: "00500", accountTitle: "Supplies Expense" };
const lookups = {
  types: [{ id: "7", status: "Active", type: "EXPENSE", disbursementTypeName: "Office Supplies", generatedAccounts: [expenseAccount] }],
  parties: [{ value: "SUP-1", label: "SUP-1", name: "Supplier 1", status: "Active" }],
  taxCodes: [],
};

test("computes a voucher detail from the matched party, type, amount, and particulars", () => {
  const payload = completeDisbursementVoucherUpload({
    documentDate: "2026-12-02", partyCode: "SUP-1", partyName: "Supplier 1", paymentMethod: "Cash",
    details: [{ partyName: "Supplier 1", disbursementTypeSnapshot: "Office Supplies", debit: 125, particulars: "Paper" }],
  }, lookups);
  assert.equal(payload.status, "DRAFT");
  assert.equal(payload.amount, 125);
  assert.equal(payload.details[0].partyCode, "SUP-1");
  assert.equal(payload.details[0].disbursementTypeId, "7");
  assert.equal(payload.details[0].accountCode, "00500");
  assert.equal(payload.details[0].particulars, "Paper");
  assert.equal(payload.details[0].grossAmount, 125);
  assert.equal(payload.details[0].netOfVatAmount, 125);
  assert.equal(payload.details[0].netPayableAmount, 125);
});

test("suggests close party and expense type names and uses confirmed maintenance records", () => {
  const payload = { details: [{ partyName: "Suplier 1", disbursementTypeSnapshot: "Office Supples", debit: 125, particulars: "Paper" }] };
  const matches = getDisbursementVoucherUploadMatches(payload, lookups);
  assert.equal(matches[0].party, undefined);
  assert.equal(matches[0].partySuggestions[0].value, "SUP-1");
  assert.equal(matches[0].type, undefined);
  assert.equal(matches[0].typeSuggestions[0].id, "7");
  const completed = completeDisbursementVoucherUpload(payload, lookups, { parties: { 0: "SUP-1" }, types: { 0: "7" } });
  assert.equal(completed.partyCode, "SUP-1");
  assert.equal(completed.partyName, "Supplier 1");
  assert.equal(completed.details[0].partyName, "Supplier 1");
  assert.equal(completed.details[0].disbursementTypeSnapshot, "Office Supplies");
  assert.equal(completed.details[0].grossAmount, 125);
  assert.equal(completed.details[0].vatAmount, 0);
  assert.equal(completed.details[0].netPayableAmount, 125);
});

test("a confirmed detail party also supplies the DV payee", () => {
  const completed = completeDisbursementVoucherUpload({
    partyName: "Suplier 1", partyCode: "SUP-1", paymentDetails: { payee: "Suplier 1" },
    details: [{ partyName: "Suplier 1", disbursementTypeSnapshot: "Office Supplies", debit: 100 }],
  }, lookups, { parties: { 0: "SUP-1" } });
  assert.equal(completed.partyName, "Supplier 1");
  assert.equal(completed.details[0].partyName, "Supplier 1");
  assert.equal(completed.paymentDetails.payee, "Supplier 1");
});

test("automatically matches a unique shortened name but excludes inactive expense types", () => {
  const variants = {
    ...lookups,
    types: [...lookups.types, { id: "8", status: "Inactive", type: "EXPENSE", disbursementTypeName: "Office Supplies Extra", generatedAccounts: [expenseAccount] }],
    parties: [{ value: "SUP-1", label: "SUP-1", name: "Supplier One Corporation", status: "Active" }],
  };
  const matches = getDisbursementVoucherUploadMatches({ details: [{ partyName: "Supplier One", disbursementTypeSnapshot: "Office Supplies" }] }, variants);
  assert.equal(matches[0].party.value, "SUP-1");
  assert.equal(matches[0].type.id, "7");
});

test("uses the party VAT default when calculating the voucher grid amounts", () => {
  const taxedLookups = { ...lookups, parties: [{ ...lookups.parties[0], vatCode: "VAT-12" }] };
  const completed = completeDisbursementVoucherUpload({
    details: [{ partyName: "Supplier 1", disbursementTypeSnapshot: "Office Supplies", debit: 112, particulars: "Paper" }],
  }, taxedLookups);
  assert.equal(completed.details[0].grossAmount, 112);
  assert.equal(completed.details[0].vatType, "VAT-12");
  assert.equal(completed.details[0].vatPercent, 12);
  assert.equal(completed.details[0].vatAmount, 12);
  assert.equal(completed.details[0].netOfVatAmount, 100);
});

test("Cash Voucher uses the same detail computation and totals net payable", () => {
  const taxedLookups = { ...lookups, parties: [{ ...lookups.parties[0], vatCode: "VAT-12", ewtCode: "WI158" }], taxCodes: [
    { id: "31", sourceKey: "ewt-2", transactionType: "Purchases", taxType: "EWT", taxCode: "WI158", officialAtcCode: "WI158", taxRate: "2%", taxDescription: "Withholding", taxAlias: null, atc: null, natureOfIncome: null },
  ] };
  const completed = completeCashVoucherUpload({
    documentDate: "2026-12-02", partyCode: "SUP-1", partyName: "Supplier 1",
    details: [{ partyName: "Supplier 1", disbursementTypeSnapshot: "Office Supplies", debit: 112, particulars: "Paper" }],
  }, taxedLookups);
  assert.equal(completed.status, "DRAFT");
  assert.equal(completed.details[0].grossAmount, 112);
  assert.equal(completed.details[0].vatType, "VAT-12");
  assert.equal(completed.details[0].vatAmount, 12);
  assert.equal(completed.details[0].netOfVatAmount, 100);
  assert.equal(completed.details[0].atcAmount, 2);
  assert.equal(completed.details[0].netPayableAmount, 110);
  assert.equal(completed.amount, 110);
});

test("both voucher uploads keep the entered Amount as gross under Gross Up", () => {
  const taxedLookups = { ...lookups, parties: [{ ...lookups.parties[0], defaultPurchaseEwtTaxSourceKey: "ewt-2", defaultTaxTreatment: "Gross Up" }], taxCodes: [
    { id: "31", sourceKey: "ewt-2", transactionType: "Purchases", taxType: "EWT", taxCode: "WI158", officialAtcCode: "WI158", taxRate: "2%", taxDescription: "Withholding", taxAlias: null, atc: null, natureOfIncome: null },
  ] };
  const payload = { details: [{ partyName: "Supplier 1", disbursementTypeSnapshot: "Office Supplies", debit: 100, particulars: "Paper" }] };
  for (const complete of [completeDisbursementVoucherUpload, completeCashVoucherUpload]) {
    const result = complete(payload, taxedLookups);
    const detail = result.details[0];
    assert.equal(detail.atcCode, "WI158");
    assert.equal(detail.atcId, "31");
    assert.equal(detail.atcTreatment, "Gross Up");
    assert.equal(detail.atcRate, 2);
    assert.equal(detail.grossAmount, 100);
    assert.equal(detail.debit, 100);
    assert.equal(detail.netOfVatAmount, 100);
    assert.equal(detail.atcAmount, 2);
    assert.equal(detail.netPayableAmount, 98);
    assert.equal(result.amount, 98);
  }
  const importedDetail = createVoucherImportedDetail({ amount: 100, disbursementType: { id: "7", disbursementTypeName: "Office Supplies" }, party: taxedLookups.parties[0], taxCodes: taxedLookups.taxCodes });
  assert.equal(importedDetail.taxDetails.grossAmount, 102.04);
  assert.equal(importedDetail.taxDetails.amount, 100);
});

test("VAT and EWT are calculated from the uploaded gross amount", () => {
  const taxedLookups = { ...lookups, parties: [{ ...lookups.parties[0], vatCode: "VAT-12", defaultPurchaseEwtTaxSourceKey: "ewt-2", defaultTaxTreatment: "Gross Up" }], taxCodes: [
    { id: "31", sourceKey: "ewt-2", transactionType: "Purchases", taxType: "EWT", taxCode: "WI158", officialAtcCode: "WI158", taxRate: "2%", taxDescription: "Withholding", taxAlias: null, atc: null, natureOfIncome: null },
  ] };
  const result = completeDisbursementVoucherUpload({ details: [{ partyName: "Supplier 1", disbursementTypeSnapshot: "Office Supplies", debit: 112 }] }, taxedLookups);
  assert.equal(result.details[0].grossAmount, 112);
  assert.equal(result.details[0].netOfVatAmount, 100);
  assert.equal(result.details[0].vatAmount, 12);
  assert.equal(result.details[0].atcAmount, 2);
  assert.equal(result.details[0].netPayableAmount, 110);
  assert.equal(result.amount, 110);
});

test("an explicit None treatment in party maintenance does not calculate EWT", () => {
  const taxedLookups = { ...lookups, parties: [{ ...lookups.parties[0], atcCode: "WI158", defaultTaxTreatment: "None" }], taxCodes: [
    { id: "31", sourceKey: "ewt-2", transactionType: "Purchases", taxType: "EWT", taxCode: "WI158", officialAtcCode: "WI158", taxRate: "2%", taxDescription: "Withholding", taxAlias: null, atc: null, natureOfIncome: null },
  ] };
  const result = completeCashVoucherUpload({ details: [{ partyName: "Supplier 1", disbursementTypeSnapshot: "Office Supplies", debit: 100 }] }, taxedLookups);
  assert.equal(result.details[0].atcCode, "WI158");
  assert.equal(result.details[0].atcTreatment, "None");
  assert.equal(result.details[0].atcAmount, 0);
  assert.equal(result.amount, 100);
});

test("review reflects uploaded Amount as gross before party and type matches resolve", () => {
  const payload = { details: [{ debit: 112, partyName: "Unknown", disbursementTypeSnapshot: "Unknown" }] };
  assert.equal(getVoucherUploadReviewValue(payload, undefined, 0, "grossAmount"), 112);
  assert.equal(getVoucherUploadReviewValue(payload, undefined, 0, "netOfVatAmount"), undefined);
  assert.equal(getVoucherUploadReviewValue(payload, { details: [{ grossAmount: 112, netOfVatAmount: 100 }] }, 0, "netOfVatAmount"), 100);
});
