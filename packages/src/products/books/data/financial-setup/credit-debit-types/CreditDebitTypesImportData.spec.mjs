import assert from "node:assert/strict";
import test from "node:test";
import { registerHooks } from "node:module";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const sourceRoot = new URL("../../../../../", import.meta.url);
const hooks = registerHooks({
  resolve(specifier, context, nextResolve) {
    const alias = "@gr8books/frontend/";
    if (!specifier.startsWith(alias)) return nextResolve(specifier, context);
    for (const extension of [".ts", ".tsx"]) {
      const url = new URL(specifier.slice(alias.length) + extension, sourceRoot);
      if (existsSync(fileURLToPath(url))) return nextResolve(url.href, context);
    }
    return nextResolve(specifier, context);
  },
});

const { parseCreditDebitTypesImportText, updateCreditDebitTypesImportCell } = await import("./CreditDebitTypesImportData.ts");
const { validateCreditDebitTypesImportRows, creditDebitTypesImportRowHasErrors } =
  await import("@gr8books/frontend/products/books/validations/financial-setup/credit-debit-types/CreditDebitTypesImportValidation");
hooks.deregister();

const accounts = [
  { accountId: "1", accountCode: "001", accountTitle: "Sales Returns" },
  { accountId: "2", accountCode: "002", accountTitle: "Bank Fees" },
  { accountId: "3", accountCode: "003", accountTitle: "Bank Fees" },
];
const header = "Memo Type,Memo Category,Purpose,Default Account Code,Default Account Title,Status\n";

test("maps reordered aliases and produces the manual-create payload", () => {
  const rows = parseCreditDebitTypesImportText(
    "Category\tCOA Code\tDescription\tType Name\tStatus\nCR\t001\tReturn of goods\tSales Return\t",
  );
  const [row] = validateCreditDebitTypesImportRows(rows, [], accounts, true);
  assert.equal(creditDebitTypesImportRowHasErrors(row), false);
  assert.equal(row.values.accountTitle, "Sales Returns");
  assert.deepEqual(row.formValues, {
    memoKind: "Credit",
    name: "Sales Return",
    description: "Return of goods",
    defaultCoaId: "1",
    status: "Active",
  });
  const generic = parseCreditDebitTypesImportText(
    "Memo Type,Memo Category,Purpose,Default Account\nBank Charge,Debit,Charge,002 - Bank Fees",
  );
  assert.equal(validateCreditDebitTypesImportRows(generic, [], accounts, true)[0].formValues.defaultCoaId, "2");
});

test("validates duplicate names only within the same memo category", () => {
  const rows = parseCreditDebitTypesImportText(
    header + "Adjustment,Credit,Return,001,,Active\n adjustment ,Credit,Return,001,,Active\nAdjustment,Debit,Charge,001,,Inactive",
  );
  const validated = validateCreditDebitTypesImportRows(rows, [], accounts, true);
  assert.ok(validated[0].cellErrors.name);
  assert.ok(validated[1].cellErrors.name);
  assert.equal(validated[2].formValues.memoKind, "Debit");
  const [existing] = validateCreditDebitTypesImportRows([rows[0]], [{ id: "9", memoKind: "Credit", name: "ADJUSTMENT" }], accounts, true);
  assert.ok(existing.cellErrors.name);
});

test("rejects missing purpose, invalid kind/status, unknown or conflicting active accounts", () => {
  const rows = parseCreditDebitTypesImportText(
    header + "First,Other,,999,,Maybe\nSecond,Debit,Purpose,001,Bank Fees,Active\nThird,Credit,Purpose,,Bank Fees,Active",
  );
  const validated = validateCreditDebitTypesImportRows(rows, [], accounts, true);
  assert.ok(
    validated[0].cellErrors.memoKind &&
      validated[0].cellErrors.description &&
      validated[0].cellErrors.status &&
      validated[0].cellErrors.accountCode,
  );
  assert.ok(validated[1].cellErrors.accountCode && validated[1].cellErrors.accountTitle);
  assert.ok(validated[2].cellErrors.accountTitle);
  assert.ok(validated.every((row) => !row.formValues));
  const fixed = updateCreditDebitTypesImportCell(rows[2], "accountCode", "002", accounts);
  assert.equal(validateCreditDebitTypesImportRows([fixed], [], accounts, true)[0].formValues.defaultCoaId, "2");
  assert.ok(validateCreditDebitTypesImportRows([fixed], [], accounts, false)[0].cellErrors.accountTitle);
});
