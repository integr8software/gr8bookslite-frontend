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

const { parseTransactionUploadCsv, parseTransactionUploadJson, parseTransactionUploadTable } = await import("./TransactionUploaderImportData.ts");
const { TransactionUploadProfiles } = await import("../../../constants/others/transaction-uploader/TransactionUploadProfiles.ts");

test("accepts mixed supported module payloads and preserves nested details", () => {
  const rows = parseTransactionUploadJson(JSON.stringify([
    { moduleCode: "JV", payload: { documentDate: "2026-12-02", lines: [{ accountCode: "00101", debit: 100 }] } },
    { moduleCode: "DV", payload: { amount: 100, partyCode: "SUP-1" } },
  ]));
  assert.equal(rows.length, 2);
  assert.equal(rows[0].error, "");
  assert.equal(rows[0].payload.lines[0].accountCode, "00101");
  assert.equal(rows[1].moduleCode, "DV");
});

test("rejects unsupported modules and non-object payloads before creating records", () => {
  const rows = parseTransactionUploadJson('[{"moduleCode":"XYZ","payload":{}},{"moduleCode":"JV","payload":[]}]');
  assert.match(rows[0].error, /no supported create API/);
  assert.match(rows[1].error, /JSON object payload/);
});

test("maps spreadsheet fields while preserving account codes and parsing numeric amounts", () => {
  const rows = parseTransactionUploadTable([
    ["Module Code", "accountCode", "totalAmount", "details"],
    ["JV", "1001", "125.50", '[{"accountCode":"00101","debit":125.5}]'],
  ]);
  assert.equal(rows[0].error, "");
  assert.equal(rows[0].payload.accountCode, "1001");
  assert.equal(rows[0].payload.totalAmount, 125.5);
  assert.equal(rows[0].payload.details[0].accountCode, "00101");
});

test("reads quoted JSON payloads from CSV without splitting embedded commas", () => {
  const rows = parseTransactionUploadCsv('Module Code,Payload JSON\r\nJV,"{""documentDate"":""2026-12-02"",""lines"":[{""accountCode"":""00101"",""debit"":100}]}"\r\n');
  assert.equal(rows[0].error, "");
  assert.equal(rows[0].payload.lines[0].accountCode, "00101");
});

test("creates one draft Disbursement Voucher per row from sections 1, 2, and 4", () => {
  const headers = ["Module Code", "DV No.", "DV Date", "Party Code", "Party Name", "Payment Method", "Bank Account Code", "Line 1 Party Name", "Line 1 Disbursement Type", "Line 1 Amount", "Line 1 Particulars", "Line 2 Party Name", "Line 2 Disbursement Type", "Line 2 Amount"];
  const rows = parseTransactionUploadTable([
    headers,
    ["DV", "DV-001", "2026-12-02", "SUP-1", "Supplier 1", "Cash", "00101", "Supplier 1", "Office Supplies", "100", "Paper", "Supplier 1", "Freight", "20"],
    ["DV", "DV-002", "2026-12-03", "SUP-2", "Supplier 2", "Cash", "00102", "Supplier 2", "Maintenance", "250", "Repair", "", "", ""],
  ]);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].error, "");
  assert.equal(rows[1].error, "");
  assert.equal(rows[0].payload.transactionNo, "DV-001");
  assert.equal(rows[0].payload.documentDate, "2026-12-02");
  assert.equal(rows[0].payload.paymentDetails.bankAccountCode, "00101");
  assert.equal(rows[0].payload.status, "DRAFT");
  assert.equal(rows[0].voucherSheet, true);
  assert.equal(rows[0].payload.amount, 120);
  assert.deepEqual(rows[0].payload.details.map(({ partyName, disbursementTypeSnapshot, debit, particulars, lineNumber }) => ({ partyName, disbursementTypeSnapshot, debit, particulars, lineNumber })), [
    { partyName: "Supplier 1", disbursementTypeSnapshot: "Office Supplies", debit: 100, particulars: "Paper", lineNumber: 1 },
    { partyName: "Supplier 1", disbursementTypeSnapshot: "Freight", debit: 20, particulars: undefined, lineNumber: 2 },
  ]);
  assert.equal(rows[1].payload.details[0].debit, 250);
});

test("marks a Disbursement Voucher row with an incomplete section 4 detail invalid", () => {
  const [row] = parseTransactionUploadTable([
    ["Module Code", "DV Date", "Party Code", "Party Name", "Payment Method", "Line 1 Party Name", "Line 1 Disbursement Type", "Line 1 Amount", "Line 1 Particulars"],
    ["DV", "2026-12-02", "SUP-1", "Supplier", "Cash", "Supplier", "", "90", "Repair"],
  ]);
  assert.match(row.error, /Disbursement Type/);
});

test("selecting a module imports multiple rows without a Module Code column", () => {
  const rows = parseTransactionUploadTable([
    ["documentDate", "currencyCode", "exchangeRate", "lines"],
    ["2026-12-02", "PHP", "1", '[{"accountCode":"00101","debit":100}]'],
    ["2026-12-03", "PHP", "1", '[{"accountCode":"00102","debit":200}]'],
  ], "JV");
  assert.equal(rows.length, 2);
  assert.equal(rows[0].moduleCode, "JV");
  assert.equal(rows[0].error, "");
  assert.equal(rows[1].payload.lines[0].debit, 200);
});

test("selected module preview reports missing required fields and wrong module rows", () => {
  const missing = parseTransactionUploadTable([["documentDate"], ["2026-12-02"]], "JV");
  assert.match(missing[0].error, /currencyCode/);
  const wrong = parseTransactionUploadTable([["Module Code", "documentDate"], ["DM", "2026-12-02"]], "JV");
  assert.match(wrong[0].error, /upload is for JV/);
});

test("selected DV template maps form columns without a Module Code column", () => {
  const [row] = parseTransactionUploadTable([
    ["Party Code", "Party Name", "Payment Method", "DV Date", "Line 1 Party Name", "Line 1 Disbursement Type", "Line 1 Amount", "Line 1 Particulars"],
    ["SUP-1", "Supplier", "Cash", "2026-12-02", "Supplier", "Office Supplies", "125", "Paper"],
  ], "DV");
  assert.equal(row.error, "");
  assert.equal(row.voucherSheet, true);
  assert.equal(row.payload.documentDate, "2026-12-02");
  assert.equal(row.payload.details[0].disbursementTypeSnapshot, "Office Supplies");
  assert.equal(row.payload.amount, 125);
});

test("selected CV template creates one draft Cash Voucher per spreadsheet row", () => {
  const rows = parseTransactionUploadTable([
    ["Party Code", "Party Name", "CV No.", "CV Date", "Project Name", "Line 1 Party Name", "Line 1 Disbursement Type", "Line 1 Amount", "Line 1 Particulars", "Line 2 Party Name", "Line 2 Disbursement Type", "Line 2 Amount"],
    ["SUP-1", "Supplier 1", "CV-001", "2026-12-02", "Main Office", "Supplier 1", "Office Supplies", "112", "Paper", "Supplier 1", "Freight", "20"],
    ["SUP-2", "Supplier 2", "CV-002", "2026-12-03", "Branch", "Supplier 2", "Maintenance", "250", "Repair", "", "", ""],
  ], "CV");
  assert.equal(rows.length, 2);
  assert.equal(rows[0].error, "");
  assert.equal(rows[1].error, "");
  assert.equal(rows[0].voucherSheet, true);
  assert.equal(rows[0].payload.transactionNo, "CV-001");
  assert.equal(rows[0].payload.documentDate, "2026-12-02");
  assert.equal(rows[0].payload.projectName, "Main Office");
  assert.equal(rows[0].payload.status, "DRAFT");
  assert.equal(rows[0].payload.details.length, 2);
  assert.equal(rows[0].payload.details[0].particulars, "Paper");
  assert.equal(rows[0].payload.details[1].debit, 20);
  assert.equal(rows[1].payload.details.length, 1);
});

test("DV and CV reuse Party Name for the first detail and DV payee without separate mappings", () => {
  for (const code of ["DV", "CV"]) {
    const [row] = parseTransactionUploadTable([
      ["Party Code", "Party Name", `${code} Date`, "Payment Method", "Line 1 Disbursement Type", "Line 1 Amount", "Line 1 Particulars", "Line 2 Disbursement Type", "Line 2 Amount"],
      ["SUP-1", "Supplier 1", "2026-12-02", "Cash", "Office Supplies", "112", "Paper", "Freight", "20"],
    ], code);
    assert.equal(row.error, "");
    assert.equal(row.payload.details[0].partyName, "Supplier 1");
    assert.equal(row.payload.details[1].partyName, "Supplier 1");
    assert.equal(row.payload.details[0].debit, 112);
    if (code === "DV") assert.equal(row.payload.paymentDetails.payee, "Supplier 1");
  }
  for (const code of ["DV", "CV"]) {
    assert.equal(TransactionUploadProfiles[code].columns.includes("Payee"), false);
    assert.equal(TransactionUploadProfiles[code].columns.includes("Line 1 Party Name"), false);
  }
});

test("legacy Payee and Line 1 Party Name values cannot override the header Party Name", () => {
  const [row] = parseTransactionUploadTable([
    ["Party Code", "Party Name", "DV Date", "Payment Method", "Payee", "Line 1 Party Name", "Line 1 Disbursement Type", "Line 1 Amount"],
    ["SUP-1", "Supplier 1", "2026-12-02", "Cash", "Different Payee", "Different Detail", "Office Supplies", "112"],
  ], "DV");
  assert.equal(row.error, "");
  assert.equal(row.payload.paymentDetails.payee, "Supplier 1");
  assert.equal(row.payload.details[0].partyName, "Supplier 1");
  assert.equal(row.payload.Payee, undefined);
});

test("CV voucher detail rows require a party, expense type, and positive amount", () => {
  const [row] = parseTransactionUploadTable([
    ["CV Date", "Party Code", "Party Name", "Line 1 Party Name", "Line 1 Disbursement Type", "Line 1 Amount"],
    ["2026-12-02", "SUP-1", "Supplier 1", "Supplier 1", "", "112"],
  ], "CV");
  assert.match(row.error, /Disbursement Type/);
});

test("every supported module has its own template profile", async () => {
  const { TransactionUploadTargets } = await import("../../../constants/others/transaction-uploader/TransactionUploaderConstants.ts");
  assert.deepEqual(Object.keys(TransactionUploadProfiles).sort(), TransactionUploadTargets.map(([code]) => code).sort());
  for (const [code] of TransactionUploadTargets) assert.ok(TransactionUploadProfiles[code].columns.length > 0);
});
