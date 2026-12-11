import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join } from "node:path";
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

const {
  createBeginningBalanceImportMapping,
  mergeBeginningBalanceImportRows,
  parseBeginningBalanceImportAmount,
  previewBeginningBalanceImport,
  suggestBeginningBalanceAccounts,
  suggestBeginningBalanceImportMapping,
} = await import("./BeginningBalanceUploaderImportData.ts");

const account = (id, accountNumber, accountName, status = "Active") => ({
  id, accountNumber, accountName, status, accountCategory: "Detail", accountType: "Asset",
  statementGroup: "", statementSection: "", normalBalance: "Debit", description: "",
});
const accounts = [
  account("cash", "1010", "Cash on Hand"),
  account("bank", "1020", "Cash in Bank"),
  account("inactive", "1030", "Closed Account", "Inactive"),
];

test("maps one Account Title field and the remaining grid fields", () => {
  const mapping = suggestBeginningBalanceImportMapping([
    "Account Code", "Account Title", "Debit", "Credit", "Party Code", "Party Name",
    "Particulars", "VAT Type", "EWT Code", "Responsibility Center", "Reference No",
  ]);
  assert.deepEqual(Object.values(mapping), Array.from({ length: 10 }, (_, index) => index + 1));
  assert.equal("accountCode" in mapping, false);
  assert.equal(mapping.accountTitle, 1);
  assert.equal(suggestBeginningBalanceImportMapping(["Account Code", "Debit"]).accountTitle, 0);
  assert.equal(createBeginningBalanceImportMapping().credit, -1);
});

test("identifies codes, titles, and unique shortened names from Account Title", () => {
  assert.equal(suggestBeginningBalanceAccounts("1010", accounts).account?.id, "cash");
  assert.equal(suggestBeginningBalanceAccounts("Cash in Bank", accounts).account?.id, "bank");
  assert.equal(suggestBeginningBalanceAccounts("Cash on", accounts).account?.id, "cash");
  assert.equal(suggestBeginningBalanceAccounts("Cash", accounts).account, undefined);
  assert.equal(suggestBeginningBalanceAccounts("1030", accounts).account, undefined);
  assert.equal(suggestBeginningBalanceAccounts("Cash on Handd", accounts).candidates[0]?.id, "cash");
  assert.equal(suggestBeginningBalanceAccounts("Asset", accounts).account, undefined);
  assert.equal(suggestBeginningBalanceAccounts("Asset", accounts).candidates.length, 2);
});

test("preview blocks ambiguous accounts and invalid debit or credit until corrected", () => {
  const mapping = suggestBeginningBalanceImportMapping(["Account Title", "Debit", "Credit"]);
  const rows = [
    ["Account Title", "Debit", "Credit"],
    ["Cash", "1,250.00", ""],
    ["Cash in Bank", "100", "50"],
    ["1010", "-10", ""],
  ];
  const preview = previewBeginningBalanceImport(rows, mapping, true, accounts);
  assert.match(preview[0].errors.join(" "), /Choose a valid account/);
  assert.match(preview[1].errors.join(" "), /not both/);
  assert.match(preview[2].errors.join(" "), /Debit must/);
  const corrected = previewBeginningBalanceImport(rows, mapping, true, accounts, { 2: "cash" });
  assert.equal(corrected[0].account?.id, "cash");
  assert.equal(corrected[0].values.debit, "1250.00");
  assert.equal(corrected[0].values.accountTitle, "Cash on Hand");
  assert.equal(parseBeginningBalanceImportAmount("₱1,250.00"), 1250);
  assert.ok(Number.isNaN(parseBeginningBalanceImportAmount("1.234")));
});

test("valid preview fills account aliases and preserves optional grid columns", () => {
  const headers = ["Account Title", "Credit", "Party Name", "Particulars", "Reference No"];
  const [row] = previewBeginningBalanceImport(
    [headers, ["Cash in Bank", "500.25", "Acme", "Opening balance", "INV-1"]],
    suggestBeginningBalanceImportMapping(headers), true, accounts,
  );
  assert.deepEqual(row.errors, []);
  assert.equal(row.values.accountCode, "1020");
  assert.equal(row.values.accntTitle, "Cash in Bank");
  assert.equal(row.values.credit, "500.25");
  assert.equal(row.values.partyName, "Acme");
  assert.equal(row.values.refNo, "INV-1");
});

test("import replaces only a trailing empty grid row and assigns fresh IDs", () => {
  const blank = { id: "2", accountCode: "", accountTitle: "", debit: "", credit: "", partyCode: "", partyName: "", particulars: "", vatType: "", atcCode: "", responsibilityCenter: "", refNo: "", accntCode: "", accntTitle: "" };
  const complete = { ...blank, id: "1", accountCode: "1010", accountTitle: "Cash on Hand", debit: "10.00" };
  const imported = { ...blank, id: "source", accountCode: "1020", accountTitle: "Cash in Bank", credit: "10.00" };
  assert.deepEqual(mergeBeginningBalanceImportRows([complete, blank], [imported]), [complete, { ...imported, id: "3" }]);
  assert.deepEqual(mergeBeginningBalanceImportRows([complete], [imported]), [complete, { ...imported, id: "2" }]);
});
