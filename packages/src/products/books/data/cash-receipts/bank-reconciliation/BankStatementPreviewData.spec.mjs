import assert from "node:assert/strict";
import test from "node:test";
import {
  detectBankStatementImport,
  loadBankStatementMappingProfile,
  matchStatementDeposits,
  parseBankStatementRows,
  saveBankStatementMappingProfile,
  suggestStatementChecks,
} from "./BankStatementPreviewData.ts";

const headers = ["Date", "Reference", "Description", "Debit", "Credit"];
const deposits = [
  { id: "1", depositNo: "BD000001", depositSlipNo: "SLIP-101", depositDate: "2026-12-21", totalAmount: 20000 },
  { id: "2", depositNo: "BD000002", depositSlipNo: "SLIP-102", depositDate: "2026-12-21", totalAmount: 20000 },
];

test("reuses a saved bank column mapping only for the same normalized header layout", () => {
  const values = new Map();
  globalThis.window = { localStorage: { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) } };
  const mapping = { date: 0, reference: 1, description: 2, debit: 3, credit: 4, amount: null };
  saveBankStatementMappingProfile("company-a", "branch-a", "bank-a", headers, mapping);
  assert.deepEqual(loadBankStatementMappingProfile("company-a", "branch-a", "bank-a", headers), mapping);
  assert.equal(loadBankStatementMappingProfile("company-a", "branch-a", "bank-a", [...headers, "Balance"]), null);
  assert.equal(loadBankStatementMappingProfile("company-a", "branch-b", "bank-a", headers), null);
  delete globalThis.window;
});

test("matches only a unique reference and amount, even when amounts repeat", () => {
  const lines = parseBankStatementRows([headers, ["2026-12-21", "SLIP-101", "Deposit", "", "20,000.00"]]);
  const matches = matchStatementDeposits(lines, deposits, "2026-12-21");
  assert.equal(matches[0].status, "exact");
  assert.equal(matches[0].depositId, "1");
});

test("flags a deposit already cleared by a saved reconciliation", () => {
  const line = parseBankStatementRows([headers, ["2026-12-21", "SLIP-101", "Deposit", "", "20,000.00"]]);
  const match = matchStatementDeposits(line, [{ ...deposits[0], alreadyReconciled: true }], "2026-12-21")[0];
  assert.equal(match.status, "already-reconciled");
  assert.match(match.reason, /already matched to a saved statement/i);
  assert.equal(match.depositId, undefined);
  assert.equal(match.candidates?.[0].id, "1");
});

test("suggests one exact-amount deposit near the statement date without auto-clearing", () => {
  const lines = parseBankStatementRows([headers, ["2026-12-23", "", "Deposit without bank reference", "", "20,000.00"]]);
  const matches = matchStatementDeposits(lines, [deposits[0]], "2026-12-23");
  assert.equal(matches[0].status, "suggested");
  assert.equal(matches[0].depositId, undefined);
  assert.equal(matches[0].candidates?.[0].id, "1");
  assert.match(matches[0].reason, /amount and date/i);
});

test("requires review when multiple deposits have the same amount within the date window", () => {
  const lines = parseBankStatementRows([headers, ["2026-12-21", "", "Deposit", "", "20,000.00"]]);
  const match = matchStatementDeposits(lines, deposits, "2026-12-21")[0];
  assert.equal(match.status, "ambiguous");
  assert.equal(match.candidates?.length, 2);
});

test("does not suggest a deposit outside the three-day date window", () => {
  const lines = parseBankStatementRows([headers, ["2026-12-25", "", "Deposit", "", "20,000.00"]]);
  assert.equal(matchStatementDeposits(lines, [deposits[0]], "2026-12-25")[0].status, "unmatched");
});

test("does not propose clearance for duplicate SOA lines or duplicate candidates", () => {
  const lines = parseBankStatementRows([
    headers,
    ["2026-12-21", "SLIP-101", "Deposit", "", "20000"],
    ["2026-12-21", "SLIP-101", "Deposit", "", "20000"],
  ]);
  assert.deepEqual(
    matchStatementDeposits(lines, deposits, "2026-12-21").map((match) => match.status),
    ["ambiguous", "ambiguous"],
  );
  const duplicateDeposits = [...deposits, { id: "3", depositNo: "BD000003", depositSlipNo: "SLIP-101", totalAmount: 20000 }];
  assert.equal(matchStatementDeposits(lines.slice(0, 1), duplicateDeposits, "2026-12-21")[0].status, "ambiguous");
});

test("flags invalid rows, later dates, and withdrawals without matching", () => {
  const lines = parseBankStatementRows([
    headers,
    ["2026-13-21", "SLIP-101", "Invalid date", "", "20000"],
    ["2026-12-22", "SLIP-101", "Later date", "", "20000"],
    ["2026-12-21", "CHECK-1", "Withdrawal", "500", ""],
  ]);
  assert.deepEqual(
    matchStatementDeposits(lines, deposits, "2026-12-21").map((match) => match.status),
    ["invalid", "after-cutoff", "unsupported"],
  );
});

test("parses OCR tables with a title row, common bank headers, and local numeric dates", () => {
  const lines = parseBankStatementRows([
    ["Bank Statement", "", "", ""],
    ["Transaction Date", "Transaction Reference", "Withdrawal Amount", "Deposit Amount"],
    ["12/21/2026", "SLIP-101", "", "20,000.00"],
  ]);
  assert.equal(lines.length, 1);
  assert.equal(lines[0].date, "2026-12-21");
  assert.equal(lines[0].credit, 20000);
});

test("normalizes compact bank dates such as 03Nov26", () => {
  const lines = parseBankStatementRows([
    ["Transaction Date", "Transaction Description", "Debit", "Credit"],
    ["03Nov26", "Sample deposit", "—", "250.00"],
  ]);
  assert.equal(lines[0].date, "2026-11-03");
  assert.equal(lines[0].error, "");
});

test("requires an explicit date order for ambiguous numeric statement dates", () => {
  const rows = [
    ["Date", "Reference", "Debit", "Credit"],
    ["05/03/2026", "SOA-1", "", "100.00"],
  ];
  const automatic = parseBankStatementRows(rows);
  assert.equal(automatic[0].date, "");
  assert.match(automatic[0].error, /date format/i);

  assert.equal(parseBankStatementRows(rows, undefined, undefined, "day-first")[0].date, "2026-03-05");
  assert.equal(parseBankStatementRows(rows, undefined, undefined, "month-first")[0].date, "2026-05-03");
});

test("auto-detects numeric dates when one component cannot be a month", () => {
  const lines = parseBankStatementRows([
    ["Date", "Reference", "Debit", "Credit"],
    ["21/12/2026", "SOA-1", "", "100.00"],
    ["12/21/2026", "SOA-2", "", "150.00"],
  ]);
  assert.deepEqual(lines.map((line) => line.date), ["2026-12-21", "2026-12-21"]);
});

test("keeps the statement calendar date for month-name dates", () => {
  const lines = parseBankStatementRows([
    ["Date", "Description", "Money out", "Money in", "Balance"],
    ["01 Oct 2026", "Rent", "950.00", "", "1,500.00"],
    ["15 Oct 2026", "Card payment", "4.95", "", "772.20"],
  ]);
  assert.deepEqual(lines.map((line) => line.date), ["2026-10-01", "2026-10-15"]);
});

test("treats statement dash placeholders as empty debit or credit cells", () => {
  const lines = parseBankStatementRows([
    ["Date", "Reference", "Debit", "Credit"],
    ["12/27/2026", "SYNTH-TEST-001", "—", "1234.56"],
    ["12/27/2026", "SYNTH-TEST-002", "100.00", "-"],
  ]);
  assert.deepEqual(
    lines.map(({ debit, credit, error }) => [debit, credit, error]),
    [
      [0, 1234.56, ""],
      [100, 0, ""],
    ],
  );
});

test("parses Philippine peso markers in numeric statement cells", () => {
  const lines = parseBankStatementRows([
    ["Date", "Reference", "Debit", "Credit"],
    ["2026-12-27", "SOA-1", "P 1,234.50", ""],
    ["2026-12-27", "SOA-2", "", "1,500.00 PHP"],
  ]);
  assert.deepEqual(lines.map(({ debit, credit, error }) => [debit, credit, error]), [
    [1234.5, 0, ""],
    [0, 1500, ""],
  ]);
});

test("offers manual mapping when statement headers are unfamiliar", () => {
  const rows = [
    ["Field A", "Field B", "Field C", "Field D"],
    ["12/27/2026", "TRACE-001", "100.00", "—"],
  ];
  const source = detectBankStatementImport(rows);
  assert.equal(source.needsMapping, true);
  const lines = parseBankStatementRows(
    rows,
    { date: 0, reference: 1, debit: 2, credit: 3, amount: null, description: null },
    source.headerIndex,
  );
  assert.deepEqual(
    [lines[0].date, lines[0].reference, lines[0].debit, lines[0].credit, lines[0].error],
    ["2026-12-27", "TRACE-001", 100, 0, ""],
  );
});

test("automatically maps common bank-specific headings into standard SOA fields", () => {
  const source = detectBankStatementImport([
    ["Transacted On", "Trace ID", "Withdrawn", "Received", "Transaction Details"],
    ["12/27/2026", "TRACE-001", "100.00", "—", "ATM withdrawal"],
  ]);
  assert.equal(source.needsMapping, false);
  const lines = parseBankStatementRows(source.rows, source.mapping, source.headerIndex);
  assert.deepEqual(
    [lines[0].date, lines[0].reference, lines[0].debit, lines[0].credit, lines[0].description, lines[0].error],
    ["2026-12-27", "TRACE-001", 100, 0, "ATM withdrawal", ""],
  );
});

test("reads the public Sample Bank layout with Money out and Money in columns", () => {
  const source = detectBankStatementImport([
    ["Date", "Description", "Money out", "Money in", "Balance"],
    ["01 Oct 2026", "Rent, Example Lettings", "950.00", "", "1,500.00"],
    ["15 Oct 2026", "Card payment, Cafe on Mill Lane", "4.95", "", "772.20"],
  ]);
  assert.equal(source.needsMapping, false);
  const lines = parseBankStatementRows(source.rows, source.mapping, source.headerIndex);
  assert.deepEqual(
    lines.map(({ date, description, debit, credit, error }) => ({ date, description, debit, credit, error })),
    [
      { date: "2026-10-01", description: "Rent, Example Lettings", debit: 950, credit: 0, error: "" },
      { date: "2026-10-15", description: "Card payment, Cafe on Mill Lane", debit: 4.95, credit: 0, error: "" },
    ],
  );
});

test("allows automatic preview when the bank statement has no reference column", () => {
  const source = detectBankStatementImport([
    ["Posting Date", "Money In", "Narrative"],
    ["2026-12-27", "250.00", "Cash deposit"],
  ]);
  assert.equal(source.needsMapping, false);
  const lines = parseBankStatementRows(source.rows, source.mapping, source.headerIndex);
  assert.deepEqual([lines[0].date, lines[0].reference, lines[0].credit, lines[0].error], ["2026-12-27", "", 250, ""]);
});

test("maps signed amount columns to credit and debit values", () => {
  const rows = [
    ["Date", "Reference", "Amount"],
    ["2026-12-21", "DEP-1", "1500.00"],
    ["2026-12-22", "CHK-1", "(250.00)"],
  ];
  const lines = parseBankStatementRows(rows, { date: 0, reference: 1, debit: null, credit: null, amount: 2, description: null }, 0);
  assert.deepEqual(
    lines.map(({ debit, credit }) => [debit, credit]),
    [
      [0, 1500],
      [250, 0],
    ],
  );
});

test("suggests only unique released checks with the same check number and amount", () => {
  const lines = parseBankStatementRows([
    headers,
    ["2026-12-21", "CHK-10", "Cheque", "500", ""],
    ["2026-12-21", "CHK-10", "Duplicate bank line", "500", ""],
  ]);
  const checks = [{ id: "DV:20:CHK-10", voucherId: "20", voucherNo: "DV000020", checkNo: "CHK-10", amount: 500 }];
  assert.deepEqual(
    suggestStatementChecks(lines, checks, "2026-12-21").map((match) => match.status),
    ["ambiguous", "ambiguous"],
  );
  assert.equal(suggestStatementChecks(lines.slice(0, 1), checks, "2026-12-21")[0].status, "suggested");
  assert.equal(suggestStatementChecks(lines.slice(0, 1), [{ ...checks[0], amount: 501 }], "2026-12-21")[0].status, "unmatched");
  assert.equal(suggestStatementChecks(lines, checks, "2026-12-20").length, 0);
});
