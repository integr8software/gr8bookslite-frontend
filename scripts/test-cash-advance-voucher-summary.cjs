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

mocks.set("next/link", { __esModule: true, default: ({ href, children, ...props }) => React.createElement("a", { ...props, href }, children) });
const { createCashAdvanceVoucherSummary: create } = loadSource(path.join(sourceRoot, "products/books/data/cash-disbursement/cash-advance/CashAdvanceVoucherSummaryData.ts"));
const source = { id: "19", no: "CA000019", role: "ADVANCE_RELEASE" };
const base = (extra = {}) => ({ id: "19", transactionNo: "CA000019", currencyCode: "PHP", amounts: { requested: "8000.00", approved: "8000.00", released: "0.00", liquidated: "0.00", grossLiquidated: "0.00", employeePayable: "0.00", reimbursed: "0.00", reimbursementOutstanding: "0.00", releaseCancelled: "0.00" }, documents: [], pendingReleaseDocuments: [], journalVouchers: [], displayStatus: "For Release", ...extra });
const entry = (amount, id = "19") => ({ cashAdvanceDetailId: id, debit: amount, credit: 0 });
const context = (extra = {}) => ({ documentType: "CV", status: "Draft", entries: [entry(8000)], ...extra });
const release = (id, amount, extra = {}) => ({ id, documentId: id, type: "CV", number: `CV${id}`, documentDate: "2026-11-11", status: "POSTED", purpose: "ADVANCE_RELEASE", effective: true, amount, ...extra });
const get = (model, label) => model.rows.find((row) => row.label === label)?.amount;

for (const kind of ["CV", "DV"]) test(`${kind} first release shows requested amount, current allocation and no posted release`, () => {
  const model = create(source, base(), context({ documentType: kind }));
  assert.equal(get(model, "Requested Amount"), 8000);
  assert.equal(get(model, "Posted Releases"), 0);
  assert.equal(get(model, "Current Voucher Amount"), 8000);
  assert.equal(get(model, "Remaining After This Voucher"), 0);
  assert.equal(model.history.length, 0);
});

test("editing a pending voucher replaces its reservation and deduplicates other pending sources", () => {
  const pending = release("2", "1000.00", { effective: false, status: "DRAFT" });
  const summary = base({ amounts: { ...base().amounts, released: "2000.00" }, documents: [release("1", "2000.00")], pendingReleaseDocuments: [pending, pending, release("3", "3000.00", { status: "FOR_APPROVAL" })] });
  const model = create(source, summary, context({ documentId: "3", entries: [entry(2500)] }));
  assert.equal(get(model, "Other Pending Releases"), 1000);
  assert.equal(get(model, "Remaining After This Voucher"), 2500);
  assert.equal(model.history.length, 3);
});

test("posted current voucher is never deducted a second time; old views use persisted allocation", () => {
  const summary = base({ amounts: { ...base().amounts, released: "2000.00" }, documents: [release("3", "2000.00")] });
  for (const entries of [[entry(2000)], []]) {
    const model = create(source, summary, context({ documentId: "3", status: "Posted", entries }));
    assert.equal(get(model, "Current Voucher Amount"), 2000);
    assert.equal(get(model, "Remaining After This Voucher"), 6000);
  }
});

for (const status of ["Cancelled", "Disapproved"]) test(`${status} voucher does not reserve release funds`, () => {
  assert.equal(get(create(source, base(), context({ status })), "Remaining After This Voucher"), 8000);
});

test("cancelled commitment and approved amount govern remaining funds", () => {
  const summary = base({ approvalAmountEnabled: true, amounts: { ...base().amounts, approved: "7000.00", released: "2000.00", releaseCancelled: "1000.00" } });
  const model = create(source, summary, context({ entries: [entry(3000)] }));
  assert.equal(get(model, "Approved Amount"), 7000);
  assert.equal(get(model, "Remaining After This Voucher"), 1000);
});

test("combined vouchers use only selected CA rows and decimal cents", () => {
  const summary = base({ amounts: { ...base().amounts, approved: "1.00" } });
  const model = create(source, summary, context({ entries: [entry(0.1), entry(0.2), entry(5000, "20"), { debit: 5000, credit: 0 }] }));
  assert.equal(get(model, "Current Voucher Amount"), 0.3);
  assert.equal(get(model, "Remaining After This Voucher"), 0.7);
});

test("overcommitted and unavailable balances stay visible rather than being clamped or fabricated", () => {
  const model = create(source, base(), context({ entries: [entry(9000)] }));
  assert.equal(get(model, "Remaining After This Voucher"), -1000);
  assert.ok(model.warnings.some((warning) => warning.includes("exceed")));
  const missing = create(source, base({ amounts: { requested: "8000.00" } }), context());
  assert.equal(get(missing, "Remaining After This Voucher"), null);
  assert.equal(get(missing, "Posted Releases"), null);
});

test("release history combines saved/pending documents once, with installment reason and View links", () => {
  const document = release("2", "1000.00", { type: "DV", status: "DRAFT", effective: false });
  const summary = base({ documents: [document], pendingReleaseDocuments: [document], releaseConfirmations: [{ documentType: "DV", documentId: "2", reason: "Second installment" }] });
  const model = create(source, summary, context());
  assert.equal(model.history.length, 1);
  assert.equal(model.history[0].note, "Second installment");
  assert.match(model.history[0].href, /disbursement-voucher\/view\/2$/);
});

const reimbursementSource = { ...source, role: "REIMBURSEMENT" };
const reimbursement = (extra = {}) => base({ amounts: { ...base().amounts, released: "8000.00", liquidated: "9500.00", grossLiquidated: "9500.00", employeePayable: "1500.00", reimbursementOutstanding: "1500.00" }, ...extra });
test("8000 release / 9500 liquidation shows the server's 1500 reimbursement", () => {
  const model = create(reimbursementSource, reimbursement(), context({ entries: [{ refId: "CA-REIMBURSEMENT:19", debit: 1500, credit: 0 }] }));
  assert.equal(get(model, "Employee Payable"), 1500);
  assert.equal(get(model, "Outstanding Reimbursement"), 1500);
  assert.equal(get(model, "Current Voucher Amount"), 1500);
});

test("historical withholding, prior payments and partial-release payable never use gross minus releases", () => {
  const summary = reimbursement({ amounts: { ...base().amounts, released: "5000.00", grossLiquidated: "5500.00", liquidated: "5450.90", liquidationWithholding: "49.10", employeePayable: "650.90", reimbursed: "200.00", reimbursementOutstanding: "450.90" } });
  const model = create(reimbursementSource, summary, context());
  assert.equal(get(model, "Outstanding Reimbursement"), 450.9);
  assert.equal(get(model, "Employee Payable"), 650.9);
  assert.equal(get(model, "Less Withholding Tax"), 49.1);
});

test("combined JV total is labeled and never summed into the CA's liquidation balance", () => {
  const journal = { id: "7", number: "JV7", documentDate: "2026-11-11", status: "POSTED", amount: "50000.00", sources: [{ type: "CV", documentId: "1" }, { type: "DV", documentId: "2" }] };
  const model = create(reimbursementSource, reimbursement({ journalVouchers: [journal, journal] }), context());
  assert.equal(get(model, "Net Liquidation"), 9500);
  assert.equal(model.history.length, 1);
  assert.equal(model.history[0].amount, 50000);
  assert.equal(model.history[0].note, "JV document total");
  assert.match(model.history[0].href, /journal-voucher\/view\/7$/);
});

let activeCompanyId = 1;
let activeBranchId = 2;
let recordOptions;
mocks.set("@gr8books/frontend/platform/hooks/app-shell/app/useAppStore", { useAppStore: (select) => select({ activeCompanyId, activeBranchId }) });
mocks.set("@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceApi", { fetchCashAdvanceById: async (id) => ({ id }) });
mocks.set("@tanstack/react-query", { skipToken: Symbol("skip"), useQuery: (options) => { recordOptions = options; return { data: { partyName: "Anjomar Topacio", cashAdvanceTypeName: "On-site Visit", particulars: "Site visit", documentDate: "2026-11-11" }, isPending: false, isError: false }; } });
const { useCashAdvanceVoucherSummary } = loadSource(path.join(sourceRoot, "products/books/hooks/cash-disbursement/cash-advance/useCashAdvanceVoucherSummary.ts"));
const tracker = (extra = {}) => ({ source, sources: [source], sourceQuery: { isError: false }, summary: { data: base(), isError: false }, ...extra });
test("detail queries follow selected CA and company/branch; clearing source disables fetching", async () => {
  useCashAdvanceVoucherSummary(tracker(), context());
  const firstKey = recordOptions.queryKey;
  assert.equal((await recordOptions.queryFn()).id, "19");
  activeCompanyId = 4; activeBranchId = 5;
  useCashAdvanceVoucherSummary(tracker({ source: { ...source, id: "20" } }), context());
  assert.notDeepEqual(recordOptions.queryKey, firstKey);
  assert.equal((await recordOptions.queryFn()).id, "20");
  assert.equal(useCashAdvanceVoucherSummary(tracker({ source: undefined, sources: [] }), context()).model, undefined);
  assert.equal(typeof recordOptions.queryFn, "symbol");
});
const { CashAdvanceVoucherSummarySection } = loadSource(path.join(sourceRoot, "products/books/ui/cash-disbursement/cash-advance/action/CashAdvanceVoucherSummarySection.tsx"));
const render = (state, props = {}) => renderToStaticMarkup(React.createElement(CashAdvanceVoucherSummarySection, { tracker: state, ...context(), ...props }));
test("both stage panels render CA details, ledger link, currency and source-specific amount", () => {
  const releaseHtml = render(tracker());
  assert.match(releaseHtml, /Cash Advance Release Summary/);
  assert.match(releaseHtml, /Anjomar Topacio/);
  assert.match(releaseHtml, /#ca-accounting-entries/);
  assert.match(releaseHtml, /Amounts in PHP/);
  assert.match(releaseHtml, /No previous release vouchers/);
  const reimbursementHtml = render(tracker({ source: reimbursementSource, summary: { data: reimbursement(), isError: false } }));
  assert.match(reimbursementHtml, /Employee Reimbursement Summary/);
  assert.match(reimbursementHtml, /1,500.00/);
  assert.match(reimbursementHtml, /Outstanding Reimbursement/);
});

test("loading, failed summary, reconciliation and removed source have explicit states", () => {
  assert.match(render(tracker({ summary: {} })), /Loading Cash Advance summary/);
  assert.match(render(tracker({ summary: { isError: true } })), /Could not load Cash Advance summary/);
  assert.match(render(tracker({ summary: { data: base({ needsReconciliation: true }), isError: false } })), /requires reconciliation/);
  assert.equal(render(tracker({ source: undefined, sources: [] })), "");
});

// Controlled CV/DV trackers must use the same state as the panel, without resolving a second selection.
mocks.set("@gr8books/frontend/products/books/hooks/cash-disbursement/cash-advance/useCashAdvanceProcessTracker", { useCashAdvanceProcessTracker: () => { throw new Error("Unexpected independent tracker query"); } });
for (const [slug, name] of [["cash-voucher", "CashVoucher"], ["disbursement-voucher", "DisbursementVoucher"]]) {
  const component = loadSource(path.join(sourceRoot, `products/books/ui/cash-disbursement/${slug}/action/${name}ProcessTracker.tsx`))[`${name}ProcessTracker`];
  test(`${name} tracker accepts shared source selection and retains ordinary voucher fallback`, () => {
    const state = tracker({ summary: { data: undefined }, sources: [source, { ...source, id: "20", no: "CA000020" }], selectSource: () => {} });
    const selected = renderToStaticMarkup(React.createElement(component, { tracker: state, voucherNo: "NEW" }));
    assert.match(selected, /CA000020/);
    const ordinary = renderToStaticMarkup(React.createElement(component, { tracker: { ...state, sources: [], source: undefined }, documentId: "8", voucherNo: "V000008" }));
    assert.match(ordinary, /V000008/);
    assert.match(ordinary, /\/view\/8/);
  });
}
