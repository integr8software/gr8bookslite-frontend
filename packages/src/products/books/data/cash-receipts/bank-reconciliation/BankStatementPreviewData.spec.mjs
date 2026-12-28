import assert from "node:assert/strict";
import test from "node:test";
import { matchStatementDeposits, parseBankStatementRows, suggestStatementChecks } from "./BankStatementPreviewData.ts";

const headers = ["Date", "Reference", "Description", "Debit", "Credit"];
const deposits = [
  { id: "1", depositNo: "BD000001", depositSlipNo: "SLIP-101", totalAmount: 20000 },
  { id: "2", depositNo: "BD000002", depositSlipNo: "SLIP-102", totalAmount: 20000 },
];

test("matches only a unique reference and amount, even when amounts repeat", () => {
  const lines = parseBankStatementRows([headers, ["2026-12-21", "SLIP-101", "Deposit", "", "20,000.00"]]);
  const matches = matchStatementDeposits(lines, deposits, "2026-12-21");
  assert.equal(matches[0].status, "exact");
  assert.equal(matches[0].depositId, "1");
});

test("does not propose clearance for duplicate SOA lines or duplicate candidates", () => {
  const lines = parseBankStatementRows([
    headers,
    ["2026-12-21", "SLIP-101", "Deposit", "", "20000"],
    ["2026-12-21", "SLIP-101", "Deposit", "", "20000"],
  ]);
  assert.deepEqual(matchStatementDeposits(lines, deposits, "2026-12-21").map((match) => match.status), ["ambiguous", "ambiguous"]);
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
  assert.deepEqual(matchStatementDeposits(lines, deposits, "2026-12-21").map((match) => match.status), ["invalid", "after-cutoff", "unsupported"]);
});

test("suggests only unique released checks with the same check number and amount", () => {
  const lines = parseBankStatementRows([
    headers,
    ["2026-12-21", "CHK-10", "Cheque", "500", ""],
    ["2026-12-21", "CHK-10", "Duplicate bank line", "500", ""],
  ]);
  const checks = [{ id: "DV:20:CHK-10", voucherId: "20", voucherNo: "DV000020", checkNo: "CHK-10", amount: 500 }];
  assert.deepEqual(suggestStatementChecks(lines, checks, "2026-12-21").map((match) => match.status), ["ambiguous", "ambiguous"]);
  assert.equal(suggestStatementChecks(lines.slice(0, 1), checks, "2026-12-21")[0].status, "suggested");
  assert.equal(suggestStatementChecks(lines.slice(0, 1), [{ ...checks[0], amount: 501 }], "2026-12-21")[0].status, "unmatched");
  assert.equal(suggestStatementChecks(lines, checks, "2026-12-20").length, 0);
});
