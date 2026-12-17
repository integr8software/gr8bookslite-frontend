import assert from "node:assert/strict";
import test from "node:test";
import { isExactJournalVoucherAccountMatch, isExactJournalVoucherPartyMatch, matchJournalVoucherImportAccount, matchJournalVoucherImportParty, mergeJournalVoucherImportPartyOptions, parseJournalVoucherDelimitedRows, parseJournalVoucherImportAmount, suggestJournalVoucherImportMapping } from "./JournalVoucherImportData.ts";

const accounts = [
  { id: "expense", source: "DISBURSEMENT", name: "Office Supplies", accountCode: "5100", accountTitle: "Office Supplies Expense" },
  { id: "service", source: "SERVICE", name: "Consulting", accountCode: "4100", accountTitle: "Consulting Revenue" },
];

test("maps Excel headers and parses quoted CSV and tab pasted rows", () => {
  assert.deepEqual(suggestJournalVoucherImportMapping(["Party Nm", "Disb Typ", "Gross Amt", "Partic"]), { account: 1, party: 0, amount: 2, particulars: 3 });
  assert.deepEqual(suggestJournalVoucherImportMapping(["Vendor Name", "Disbursement Type Name", "Amount PHP", "Description"]), { account: 1, party: 0, amount: 2, particulars: 3 });
  assert.deepEqual(suggestJournalVoucherImportMapping(["Party Name", "Account Title", "Gross Amount", "Particulars"]), { account: 1, party: 0, amount: 2, particulars: 3 });
  assert.deepEqual(suggestJournalVoucherImportMapping(["Name", "Disbursement Type", "Amount", "Particulars"]), { account: 1, party: 0, amount: 2, particulars: 3 });
  assert.deepEqual(suggestJournalVoucherImportMapping(["Customer Name", "Disbursement Category", "Total Amount", "Narration"]), { account: 1, party: 0, amount: 2, particulars: 3 });
  assert.deepEqual(suggestJournalVoucherImportMapping(["Pary Nme", "Disbursemnt Typ", "Gross Amunt", "Particulrs"]), { account: 1, party: 0, amount: 2, particulars: 3 });
  assert.deepEqual(parseJournalVoucherDelimitedRows('Account Title,Party Name,Amount,Particulars\n"Office Supplies","Acme, Inc.","1,000","Paper"'), [
    ["Account Title", "Party Name", "Amount", "Particulars"],
    ["Office Supplies", "Acme, Inc.", "1,000", "Paper"],
  ]);
  assert.deepEqual(parseJournalVoucherDelimitedRows("Account Title\tParty Name\nOffice Supplies\tAcme"), [["Account Title", "Party Name"], ["Office Supplies", "Acme"]]);
});

test("auto validates Disbursement Type names and keeps chart titles as suggestions only", () => {
  assert.deepEqual(matchJournalVoucherImportAccount(" office supplies ", accounts).map((item) => item.id), ["expense"]);
  assert.deepEqual(matchJournalVoucherImportAccount("Office Supplies Expense", accounts).map((item) => item.id), ["expense"]);
  assert.equal(isExactJournalVoucherAccountMatch("Office Supplies Expense", accounts[0]), false);
  assert.deepEqual(matchJournalVoucherImportAccount("5100", accounts), []);
  assert.deepEqual(matchJournalVoucherImportAccount("Consulting", accounts), []);
  assert.deepEqual(matchJournalVoucherImportAccount("missing", accounts), []);
  assert.deepEqual(matchJournalVoucherImportAccount("Office Supplie", accounts).map((item) => item.id), ["expense"]);
  assert.equal(isExactJournalVoucherAccountMatch("Office Supplie", accounts[0]), false);
  const parties = [{ name: "Acme Trading", value: "Acme Trading", label: "P001" }];
  assert.deepEqual(matchJournalVoucherImportParty("P001", parties).map((item) => item.name), ["Acme Trading"]);
  assert.deepEqual(matchJournalVoucherImportParty("Acme Tradng", parties).map((item) => item.name), ["Acme Trading"]);
  assert.equal(isExactJournalVoucherPartyMatch("Acme Tradng", parties[0]), false);
  assert.deepEqual(matchJournalVoucherImportParty("unknown", parties), []);
  const merged = mergeJournalVoucherImportPartyOptions([
    { name: "Acme Trading", value: "Acme Trading", label: "P001" },
    { name: "Acme Trading", value: "P001", label: "P001", partyId: "party-1" },
  ]);
  assert.equal(merged.length, 1);
  assert.equal(merged[0].value, "P001");
  assert.equal(matchJournalVoucherImportParty("Acme Trading", merged).length, 1);
  assert.equal(mergeJournalVoucherImportPartyOptions([
    { name: "Acme Trading", value: "Acme Trading" },
    { name: "Acme Trading", value: "P001", label: "P001" },
  ]).length, 1);
  assert.equal(matchJournalVoucherImportParty("Acme Trading", [
    { name: "Acme Trading", value: "P001", label: "P001" },
    { name: "Acme Trading", value: "P002", label: "P002" },
  ]).length, 2);
});

test("parses currency and accounting negative amounts", () => {
  assert.equal(parseJournalVoucherImportAmount("₱1,250.50"), 1250.5);
  assert.equal(parseJournalVoucherImportAmount("(200)"), -200);
  assert.ok(Number.isNaN(parseJournalVoucherImportAmount("")));
});
