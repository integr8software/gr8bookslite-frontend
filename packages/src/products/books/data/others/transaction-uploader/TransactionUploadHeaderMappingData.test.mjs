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

const { mapTransactionUploadRows, parsePastedTransactionTable, suggestTransactionUploadMapping } = await import("./TransactionUploadHeaderMappingData.ts");

test("suggests known aliases from pasted Excel cells and validates each transaction row", () => {
  const source = parsePastedTransactionTable("Transaction Date\tCurrency Code\tExchange Rate\tLines\n2026-12-02\tPHP\t1\t[{\"accountCode\":\"00101\",\"debit\":100}]\n2026-12-03\tPHP\t1\t[{\"accountCode\":\"00102\",\"debit\":200}]");
  const fields = ["documentDate", "currencyCode", "exchangeRate", "lines"];
  const mapping = suggestTransactionUploadMapping(source[0], fields);
  assert.deepEqual(mapping, { documentDate: 0, currencyCode: 1, exchangeRate: 2, lines: 3 });
  const rows = mapTransactionUploadRows(source, fields, mapping, "JV");
  assert.equal(rows.length, 2);
  assert.equal(rows[0].error, "");
  assert.equal(rows[1].payload.lines[0].accountCode, "00102");
});

test("quoted CSV cells stay intact when pasted", () => {
  const rows = parsePastedTransactionTable('Name,Lines\nSupplier,"[{""accountCode"":""00101"",""debit"":100}]"');
  assert.equal(rows[1][1], '[{"accountCode":"00101","debit":100}]');
});
