/* eslint-disable @typescript-eslint/no-require-imports -- Standalone CommonJS regression runner. */
const assert = require("node:assert/strict");
const test = require("node:test");
const fs = require("node:fs");
const path = require("node:path");
const { createRequire } = require("node:module");
const ts = require("typescript");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");

const sourceRoot = path.resolve(__dirname, "../packages/src");
const modules = new Map();
const mocks = new Map();
function loadSource(filename) {
  if (modules.has(filename)) return modules.get(filename).exports;
  const sourceModule = { exports: {} };
  modules.set(filename, sourceModule);
  const code = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    fileName: filename,
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  }).outputText;
  const localRequire = createRequire(filename);
  new Function("require", "module", "exports", code)((id) => {
    if (mocks.has(id)) return mocks.get(id);
    if (!id.startsWith("@gr8books/frontend/")) return localRequire(id);
    const sourcePath = path.join(sourceRoot, id.slice("@gr8books/frontend/".length));
    return loadSource(`${sourcePath}${fs.existsSync(`${sourcePath}.ts`) ? ".ts" : ".tsx"}`);
  }, sourceModule, sourceModule.exports);
  return sourceModule.exports;
}
const data = loadSource(path.join(sourceRoot, "products/books/data/cash-disbursement/cash-advance/CashAdvanceAccountingData.ts"));
const makeDocument = (key, purpose, extra = {}) => ({
  key, type: key.split(":")[0], documentId: key.split(":")[1], number: key.replace(":", "00000"),
  documentDate: "2026-11-01", status: "POSTED", currencyCode: "PHP", purpose, availability: "AVAILABLE", sharedVoucher: false,
  journal: { currencyCode: "PHP", totalDebit: "8000.00", totalCredit: "8000.00", variance: "0.00", rows: [
    { id: "1", lineNumber: 1, accountCode: "1010103004", accountTitle: "Advances to Employees", debit: "8000.00", credit: "0.00", particulars: "CA Release – CA000005" },
    { id: "2", lineNumber: 2, accountCode: "1020001001", accountTitle: "Cash in Bank – BDO (Makati)", debit: "0.00", credit: "8000.00", particulars: "CA Release – CA000005" },
  ] }, ...extra,
});
const documents = [makeDocument("DV:6", "ADVANCE_RELEASE"), makeDocument("JV:3", "LIQUIDATION"), makeDocument("DV:8", "REIMBURSEMENT")];
let state;
let directRender = false;
mocks.set("react", { ...React, useId: () => directRender ? "interaction-test" : React.useId(), useRef: (value) => directRender ? { current: value } : React.useRef(value) });
mocks.set("@gr8books/frontend/products/books/hooks/cash-disbursement/cash-advance/useCashAdvanceAccountingEntries", { useCashAdvanceAccountingEntries: () => state });
const { CashAdvanceAccountingEntryTable } = loadSource(path.join(sourceRoot, "products/books/ui/cash-disbursement/cash-advance/entries/CashAdvanceAccountingEntryTable.tsx"));
function render(overrides = {}, recordId = "19") {
  state = { tabs: data.createCashAdvanceAccountingTabs(documents), selectedDocument: documents[0], selectDocument: () => {}, retryLoad: () => {}, ...overrides };
  return renderToStaticMarkup(React.createElement(CashAdvanceAccountingEntryTable, { recordId }));
}

test("labels each document by purpose and identifies additional releases", () => {
  const tabs = data.createCashAdvanceAccountingTabs([documents[0], makeDocument("CV:7", "ADVANCE_RELEASE"), ...documents.slice(1), makeDocument("AR:9", "REFUND")]);
  assert.deepEqual(tabs.map((tab) => tab.label), ["Original Release (DV000006)", "Additional Release (CV000007)", "Liquidation (JV000003)", "Reimbursement (DV000008)", "Refund (AR000009)"]);
});
test("keeps selection through refresh and falls back when the document disappears", () => {
  assert.equal(data.selectCashAdvanceAccountingDocument([...documents], "JV:3").key, "JV:3");
  assert.equal(data.selectCashAdvanceAccountingDocument(documents, "DV:99").key, "DV:6");
  assert.equal(data.selectCashAdvanceAccountingDocument([], null), undefined);
});
test("renders the reference columns, saved particulars, totals, and accessible document tabs", () => {
  const html = render();
  for (const text of ["Accounting Entries", "Original Release (DV000006)", "Liquidation (JV000003)", "Reimbursement (DV000008)", "Account Code", "Account Title", "Debit", "Credit", "Particulars", "Totals", "Variance: 0.00", "CA Release – CA000005"]) assert.ok(html.includes(text), text);
  assert.equal((html.match(/8,000\.00/g) ?? []).length, 4);
  assert.ok(!html.includes(">0.00</td>"));
  assert.ok(html.includes('role="tablist"') && html.includes('role="tabpanel"') && html.includes('aria-selected="true"'));
  assert.ok(html.includes("min-w-[720px]") && html.includes("overflow-x-auto"));
});
test("renders selected-journal totals and the shared-voucher note", () => {
  const selectedDocument = makeDocument("JV:3", "LIQUIDATION", { sharedVoucher: true, journal: { ...documents[0].journal, totalDebit: "9000.00", totalCredit: "8999.99", variance: "0.01" } });
  const html = render({ selectedDocument });
  assert.ok(html.includes("9,000.00") && html.includes("8,999.99") && html.includes("Variance: 0.01"));
  assert.ok(html.includes("Shared voucher:") && html.includes("text-coralpink"));
});
test("distinguishes unsaved, empty, loading, retryable failure, and forbidden states", () => {
  assert.ok(render({}, "").includes("Save this Cash Advance"));
  assert.ok(render({ selectedDocument: undefined }).includes("No linked documents"));
  assert.ok(render({ isLoading: true }).includes("Loading accounting entries"));
  assert.ok(render({ isError: true }).includes("Retry"));
  const forbidden = render({ isError: true, isForbidden: true });
  assert.ok(forbidden.includes("permission") && !forbidden.includes("Retry") && !forbidden.includes("8,000.00"));
});
test("does not present unposted, forbidden, cancelled, or missing journals as posted entries", () => {
  for (const availability of ["UNPOSTED", "FORBIDDEN", "MISSING_DOCUMENT", "MISSING_JOURNAL"]) {
    const selectedDocument = { ...documents[0], availability, journal: null };
    const html = render({ selectedDocument });
    assert.ok(data.getCashAdvanceAccountingMessage(selectedDocument));
    assert.ok(!html.includes("<table") && !html.includes("Variance:"));
  }
  assert.ok(data.getCashAdvanceAccountingMessage({ ...documents[0], availability: "UNPOSTED", status: "CANCELLED" }).includes("No posted accounting entries"));
});
test("document tabs support click, arrow wrapping, Home, End, and focus movement", () => {
  const selections = [];
  render({ selectDocument: (key) => selections.push(key) });
  directRender = true;
  let tree;
  try { tree = CashAdvanceAccountingEntryTable({ recordId: "19" }); }
  finally { directRender = false; }
  const tabs = [];
  function visit(node) {
    if (!node || typeof node !== "object") return;
    if (node.props?.role === "tab") tabs.push(node);
    React.Children.forEach(node.props?.children, visit);
  }
  visit(tree);
  let focused;
  tabs.forEach((tab, index) => tab.props.ref({ focus: () => { focused = index; } }));
  tabs[1].props.onClick();
  assert.equal(selections.pop(), "JV:3");
  for (const [index, key, expected] of [[0, "ArrowRight", 1], [0, "ArrowLeft", 2], [2, "ArrowRight", 0], [1, "Home", 0], [0, "End", 2]]) {
    let prevented = false;
    tabs[index].props.onKeyDown({ key, preventDefault: () => { prevented = true; } });
    assert.equal(selections.pop(), documents[expected].key);
    assert.equal(focused, expected);
    assert.equal(prevented, true);
  }
  tabs[0].props.onKeyDown({ key: "Tab", preventDefault: () => assert.fail("Native Tab navigation must remain available") });
});

