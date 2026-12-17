import assert from "node:assert/strict";
import test from "node:test";
import { chooseVoucherImportParty, getVoucherImportPartyCandidates, getVoucherImportPartyIssue, resolveVoucherImportFormParty } from "./VoucherImportPartyData.ts";

test("blank Excel party cells are optional even when the party column is mapped", () => {
  assert.equal(getVoucherImportPartyIssue("", undefined, 0), null);
  assert.equal(getVoucherImportPartyIssue("   ", undefined, 3), null);
});

test("nonblank party cells still require a resolved maintenance match", () => {
  assert.equal(getVoucherImportPartyIssue("Unknown Customer", undefined, 0), "unmatched");
  assert.equal(getVoucherImportPartyIssue("Acme", undefined, 2), "confirm");
  assert.equal(getVoucherImportPartyIssue("Acme", { value: "P001" }, 2), null);
});

test("uses the form party only for blank Excel names and keeps nonblank names for matching", () => {
  const formParty = { name: "Header Customer", value: "P001" };
  const excelParty = { name: "Excel Customer", value: "P002" };
  assert.equal(chooseVoucherImportParty("", undefined, formParty), formParty);
  assert.equal(chooseVoucherImportParty("   ", undefined, formParty), formParty);
  assert.equal(chooseVoucherImportParty("Missing Customer", undefined, formParty), undefined);
  assert.equal(chooseVoucherImportParty("Excel Customer", excelParty, formParty), excelParty);
  assert.equal(chooseVoucherImportParty("Acme", undefined, formParty), undefined);
  assert.equal(chooseVoucherImportParty("Missing Customer", undefined, undefined), undefined);
});

test("resolves the No. 1 Information party by code or name", () => {
  const option = { name: "Header Customer", value: "P001", defaultTaxTreatment: "Inclusive" };
  assert.equal(resolveVoucherImportFormParty("P001", "Header Customer", [option]), option);
  assert.equal(resolveVoucherImportFormParty("", "Header Customer", [option]), option);
  assert.deepEqual(resolveVoucherImportFormParty("P002", "Unlisted Supplier", [option]), { name: "Unlisted Supplier", value: "P002", label: "P002" });
  assert.equal(resolveVoucherImportFormParty("", "", [option]), undefined);
});

test("offers maintenance choices for unmatched nonblank names and none for blank cells", () => {
  const available = [{ name: "Acme", value: "P001" }, { name: "Beta", value: "P002" }];
  assert.deepEqual(getVoucherImportPartyCandidates("", [], available), []);
  assert.deepEqual(getVoucherImportPartyCandidates("Unknown", [], available), available);
  assert.deepEqual(getVoucherImportPartyCandidates("Acme", [available[0]], available), [available[0]]);
});
