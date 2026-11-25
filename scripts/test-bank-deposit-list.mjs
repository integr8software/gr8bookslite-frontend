import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { createTable, getCoreRowModel, getSortedRowModel, getPaginationRowModel } from "@tanstack/react-table";

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));

// Run feature logic without starting Next or requiring a database.
function loadFeature(relativePath) {
  const source = fs.readFileSync(path.join(scriptDirectory, "..", relativePath), "utf8");
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  const loaded = { exports: {} };
  const featureRequire = (name) => {
    if (name.endsWith("ModuleCatalogData")) return { getModuleRoute: () => "/books/cash-receipt/bank-deposit" };
    throw new Error(`Unexpected runtime dependency: ${name}`);
  };
  new Function("require", "module", "exports", compiled)(featureRequire, loaded, loaded.exports);
  return loaded.exports;
}

const { filterBankDeposits, getBankDepositStatistics } = loadFeature(
  "packages/src/products/books/data/cash-receipt/bank-deposit/BankDepositListData.ts",
);
const { BankDepositTableColumns, BankDepositDefaultSorting } = loadFeature(
  "packages/src/products/books/constants/cash-receipt/bank-deposit/BankDepositConstants.ts",
);
const records = Array.from({ length: 23 }, (_, i) => ({
  id: String(i + 1),
  transactionNo: `BD-${String(i + 1).padStart(8, "0")}`,
  depositDate: `2026-11-${String(i + 1).padStart(2, "0")}`,
  bankAccount: { bankName: i % 2 ? "Metrobank" : "AUB", accountNumber: "123456", accountName: "Operating account", accountCode: "1101" },
  depositSlipNo: i === 4 ? "SLIP-005" : null,
  currencyCode: "PHP",
  status: ["DRAFT", "POSTED", "CANCELLED"][i % 3],
  totalAmount: [100, 20, 300][i % 3],
  details: Array.from({ length: (i % 3) + 1 }, () => ({})),
}));
const noFilters = { query: "", status: "all", dateRange: { from: "", to: "" } };

test("search matches bank, account, and slip fields, trims spaces, and handles missing references", () => {
  assert.equal(filterBankDeposits(records, { ...noFilters, query: "  mEtRoBaNk " }).length, 11);
  assert.equal(filterBankDeposits(records, { ...noFilters, query: "operating" }).length, 23);
  assert.equal(filterBankDeposits(records, { ...noFilters, query: "SLIP-005" })[0].id, "5");
  assert.equal(filterBankDeposits(records, { ...noFilters, query: "not found" }).length, 0);
});

test("status and inclusive date range work together", () => {
  const result = filterBankDeposits(records, { query: "AUB", status: "DRAFT", dateRange: { from: "2026-11-07", to: "2026-11-13" } });
  assert.deepEqual(
    result.map((record) => record.id),
    ["7", "13"],
  );
});

test("summary counts cover all branch records and empty branches", () => {
  assert.deepEqual(getBankDepositStatistics(records), { total: 23, draft: 8, posted: 8, cancelled: 7 });
  assert.deepEqual(getBankDepositStatistics([]), { total: 0, draft: 0, posted: 0, cancelled: 0 });
});

test("table sorts dates and numeric totals, paginates records, and respects visible columns", () => {
  let state = { sorting: BankDepositDefaultSorting, pagination: { pageIndex: 0, pageSize: 10 }, columnVisibility: {} };
  const table = createTable({
    data: records,
    columns: BankDepositTableColumns,
    state,
    onStateChange: (update) => {
      state = typeof update === "function" ? update(state) : update;
      table.setOptions((options) => ({ ...options, state }));
    },
    renderFallbackValue: null,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });
  assert.equal(table.getPageCount(), 3);
  assert.equal(table.getRowModel().rows[0].original.id, "23");
  assert.equal(table.getRowModel().rows.length, 10);
  table.setPageIndex(2);
  assert.deepEqual(
    table.getRowModel().rows.map((row) => row.original.id),
    ["3", "2", "1"],
  );
  table.setSorting([{ id: "totalAmount", desc: false }]);
  table.setPageIndex(0);
  assert.equal(table.getRowModel().rows[0].original.totalAmount, 20);
  table.getColumn("depositSlipNo").toggleVisibility(false);
  assert.equal(
    table.getVisibleLeafColumns().some((column) => column.id === "depositSlipNo"),
    false,
  );
  assert.equal(table.getColumn("transactionNo").getCanHide(), false);
  assert.equal(table.getColumn("actions").getCanSort(), false);
});
