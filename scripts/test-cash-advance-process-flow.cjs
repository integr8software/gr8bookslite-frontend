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
mocks.set("@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu", { ModuleActionMenu: ({ label, items }) => React.createElement("div", { "data-reference-menu": true, "aria-label": label }, items.map((item) => React.createElement("a", { key: item.href ?? item.label, href: item.href }, item.label))) });
const ref = loadSource(path.join(sourceRoot, "products/books/data/cash-disbursement/cash-advance/CashAdvanceReferenceData.ts"));
const dates = loadSource(path.join(sourceRoot, "products/books/data/cash-disbursement/cash-advance/CashAdvanceData.ts"));
const processData = loadSource(path.join(sourceRoot, "products/books/data/cash-disbursement/cash-advance/CashAdvanceProcessData.ts"));
const viewData = loadSource(path.join(sourceRoot, "products/books/data/cash-disbursement/cash-advance/CashAdvanceViewData.ts"));
const { ModuleTransactionTracker } = loadSource(path.join(sourceRoot, "products/books/ui/transaction-screen/ModuleTransactionTracker.tsx"));
const summary = (extra = {}) => ({ id: "19", transactionNo: "CA000019", currencyCode: "PHP", amounts: { requested: "8000.00", approved: "8000.00", released: "8000.00", liquidated: "9500.00", refunded: "0.00", reimbursed: "1500.00", advanceOutstanding: "0.00", reimbursementOutstanding: "0.00" }, documents: [], pendingReleaseDocuments: [], journalVouchers: [], releaseStatus: "Fully Released", liquidationProgress: "Fully Liquidated", settlementStatus: "Settled", lifecycle: "Open", outcome: "For Reimbursement", ...extra });
const release = (id, type = "DV", extra = {}) => ({ id, documentId: id, type, number: `${type}00000${id}`, documentDate: "2026-11-11", status: "POSTED", purpose: "ADVANCE_RELEASE", amount: "8000.00", effective: true, ...extra });
const html = (stages) => renderToStaticMarkup(React.createElement(ModuleTransactionTracker, { steps: stages, currentStep: "RELEASE" }));

test("single transactions display their document number and direct View link without a dropdown", () => {
  const steps = ref.createCashAdvanceWorkflowStages(summary({ documents: [release("6")] }));
  assert.equal(steps[0].documentNo, "DV000006");
  assert.equal(steps[0].label, "Disbursement Voucher");
  assert.match(steps[0].href, /\/view\/6$/);
  const rendered = html(steps);
  assert.ok(rendered.includes("DV000006"));
  assert.ok(!rendered.includes("data-reference-menu"));
});

test("multiple release types have one dropdown with distinct View links, deduplicating documents", () => {
  const steps = ref.createCashAdvanceWorkflowStages(summary({ documents: [release("6"), release("7", "CV"), release("6")] }));
  assert.equal(steps[0].documentNo, "2 transactions");
  assert.equal(steps[0].references.length, 2);
  assert.ok(!steps[0].href);
  const rendered = html(steps);
  assert.ok(rendered.includes("data-reference-menu") && rendered.includes("CV000007") && rendered.includes("DV000006"));
});

test("empty stages have no links or dropdowns; pending releases are visible", () => {
  const empty = ref.createCashAdvanceWorkflowStages(summary());
  assert.ok(empty.every((stage) => !stage.href && stage.references.length === 0));
  assert.ok(!html(empty).includes("data-reference-menu"));
  const steps = ref.createCashAdvanceWorkflowStages(summary({ pendingReleaseDocuments: [release("6", "DV", { status: "DRAFT" })] }));
  assert.equal(steps[0].documentNo, "DV000006");
  assert.ok(steps[0].references[0].label.includes("DRAFT"));
});

test("liquidation and refund/reimbursement stages use the same single/multiple rule", () => {
  const journal = { id: "3", number: "JV000003", amount: "9500.00", status: "POSTED", documentDate: "2026-11-11" };
  const steps = ref.createCashAdvanceWorkflowStages(summary({ journalVouchers: [journal, journal], documents: [release("8", "DV", { purpose: "REIMBURSEMENT" }), release("9", "AR", { purpose: "REFUND" })] }));
  assert.equal(steps[1].code, "LIQUIDATION");
  assert.equal(steps[1].documentNo, "JV000003");
  assert.equal(steps[2].documentNo, "2 transactions");
  assert.ok(steps[2].references.some((row) => row.label.startsWith("Refund")));
  assert.ok(steps[2].references.some((row) => row.label.startsWith("Reimbursement")));
});

test("copied source IDs and purposes survive multiple rows and clear when the source rows are removed", () => {
  const sources = processData.getCopiedCashAdvanceVoucherSources([{ cashAdvanceDetailId: "19" }, { cashAdvanceDetailId: "19" }, { cashAdvanceDetailId: "20" }, { refId: "CA-REIMBURSEMENT:21" }]);
  assert.deepEqual(sources, [{ id: "19", role: "ADVANCE_RELEASE" }, { id: "20", role: "ADVANCE_RELEASE" }, { id: "21", role: "REIMBURSEMENT" }]);
  assert.deepEqual(processData.getCopiedCashAdvanceVoucherSources([]), []);
  assert.equal(processData.getCashAdvanceProcessStage("ADVANCE_RELEASE"), "RELEASE");
  assert.equal(processData.getCashAdvanceProcessStage("REIMBURSEMENT"), "SETTLEMENT");
});

test("arrival time is preserved in Manila independently of the workstation timezone", () => {
  assert.equal(dates.toArrivalInputValue("2026-11-20T16:30:00.000Z"), "2026-11-21T00:30");
  assert.equal(dates.toArrivalInputValue("2026-11-20"), "");
  const due = dates.describeCashAdvanceTypeDue({ basis: "ACTUAL_ARRIVAL", expectedEventDate: "2026-11-20T16:30:00.000Z", term: 48, termUnit: "HOUR" });
  assert.ok(due.label.includes("23 Nov 2026") && due.label.includes("00:30"), due.label);
  const calendar = dates.describeCashAdvanceTypeDue({ basis: "ACTUAL_ARRIVAL", expectedEventDate: "2026-11-20T16:30:00.000Z", term: 1, termUnit: "DAY" });
  assert.ok(calendar.label.includes("22 Nov 2026"), calendar.label);
});

test("zero balances do not mark an unclosed request Closed", () => {
  assert.equal(viewData.createCashAdvanceStatusSteps(summary())[3].complete, false);
  assert.equal(viewData.createCashAdvanceStatusSteps(summary({ lifecycle: "Closed" }))[3].complete, true);
  assert.equal(viewData.createCashAdvanceStatusSteps(summary({ lifecycle: "Closed", needsReconciliation: true }))[3].complete, false);
});

test("settlement history keeps document purposes and statuses without summing unlike transactions", () => {
  const rows = viewData.createCashAdvanceSettlementHistory(summary({ documents: [release("6"), release("8", "DV", { purpose: "REIMBURSEMENT" })], pendingReleaseDocuments: [release("7", "CV", { number: null, status: "DRAFT" })] }));
  assert.equal(rows.length, 3);
  assert.ok(rows.some((row) => row.module === "CV" && row.status === "DRAFT"));
  assert.ok(rows.some((row) => row.purpose === "Reimbursement (Excess)"));
});

let trackerState;
mocks.set("@gr8books/frontend/products/books/hooks/cash-disbursement/cash-advance/useCashAdvanceProcessTracker", { useCashAdvanceProcessTracker: () => trackerState });
const { CashAdvanceProcessTracker } = loadSource(path.join(sourceRoot, "products/books/ui/cash-disbursement/cash-advance/action/CashAdvanceProcessTracker.tsx"));
function processHtml(props, overrides = {}) {
  trackerState = { sources: [{ id: "19", no: "CA000019", role: "ADVANCE_RELEASE" }], source: { id: "19", no: "CA000019", role: "ADVANCE_RELEASE" }, sourceQuery: {}, summary: { data: summary() }, selectSource: () => {}, ...overrides };
  return renderToStaticMarkup(React.createElement(CashAdvanceProcessTracker, { documentType: "DV", documentNo: "DV000001", ...props }));
}
test("copied unsaved documents show their current stage and multiple CA sources get a selector", () => {
  const rendered = processHtml({ copiedSources: [{ id: "19", role: "ADVANCE_RELEASE" }] }, { sources: [{ id: "19", no: "CA000019" }, { id: "20", no: "CA000020" }] });
  assert.ok(rendered.includes("New DV") && rendered.includes("CA000020") && rendered.includes("<select"));
  assert.ok(!rendered.includes("/view/undefined"));
  const reimburse = processHtml({}, { source: { id: "19", role: "REIMBURSEMENT" } });
  assert.ok(reimburse.includes("Reimbursement") && reimburse.includes('aria-current="step"'));
});
test("workflow loading, retryable error, and ordinary-module fallback remain distinct", () => {
  assert.ok(processHtml({}, { isLoadingSources: true }).includes("Loading transaction workflow"));
  assert.ok(processHtml({}, { sourceQuery: { isError: true } }).includes("Retry"));
  assert.ok(processHtml({ fallback: "Ordinary voucher flow" }, { source: undefined }).includes("Ordinary voucher flow"));
});


test("new installments retain access to existing releases in the reference menu", () => {
  const rendered = processHtml({ copiedSources: [{ id: "19", role: "ADVANCE_RELEASE" }] }, { summary: { data: summary({ documents: [release("6")] }) } });
  assert.ok(rendered.includes("New DV") && rendered.includes("DV000006") && rendered.includes("data-reference-menu"));
});

const { CashAdvanceStatusPanels } = loadSource(path.join(sourceRoot, "products/books/ui/cash-disbursement/cash-advance/action/CashAdvanceStatusPanels.tsx"));
const { CashAdvanceSettlementHistory } = loadSource(path.join(sourceRoot, "products/books/ui/cash-disbursement/cash-advance/action/CashAdvanceSettlementHistory.tsx"));
test("View renders outstanding balances, status, history and ledger navigation", () => {
  const panels = renderToStaticMarkup(React.createElement(CashAdvanceStatusPanels, { summary: summary({ lifecycle: "Closed" }), isLoading: false, onRetry: () => {} }));
  for (const label of ["Employee CA Outstanding", "Company Reimbursement Outstanding", "CA Status", "All liquidation and settlement transactions are completed", "8,000.00", "9,500.00"]) assert.ok(panels.includes(label), label);
  const history = renderToStaticMarkup(React.createElement(CashAdvanceSettlementHistory, { summary: summary({ documents: [release("6"), release("8", "DV", { purpose: "REIMBURSEMENT" })] }), number: 7, isLoading: false, onRetry: () => {} }));
  for (const label of ["CA Settlement History", "2 linked transactions", "Reimbursement (Excess)", "View CA Ledger", "#ca-accounting-entries"]) assert.ok(history.includes(label), label);
});

let processSelection;
let selectedSource;
let appScope = { activeCompanyId: 1, activeBranchId: 2 };
mocks.set("react", { ...React, useState: () => [processSelection, (next) => { selectedSource = next; }] });
mocks.set("@tanstack/react-query", { skipToken: Symbol("skip"), useQuery: ({ queryKey }) => queryKey.includes("process-sources") ? { data: { sources: [] } } : { data: summary() } });
mocks.set("@gr8books/frontend/platform/hooks/app-shell/app/useAppStore", { useAppStore: (selector) => selector(appScope) });
mocks.set("@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceSettlementApi", {});
const { useCashAdvanceProcessTracker } = loadSource(path.join(sourceRoot, "products/books/hooks/cash-disbursement/cash-advance/useCashAdvanceProcessTracker.ts"));
test("the CA selector retains valid selection and falls back after source removal or scope change", () => {
  const sources = [{ id: "19", role: "ADVANCE_RELEASE" }, { id: "20", role: "ADVANCE_RELEASE" }];
  processSelection = { context: "1:2:DV:new", id: "20" };
  assert.equal(useCashAdvanceProcessTracker({ documentType: "DV", documentNo: "DV1", copiedSources: sources }).source.id, "20");
  const changed = useCashAdvanceProcessTracker({ documentType: "DV", documentNo: "DV1", copiedSources: sources.slice(0, 1) });
  assert.equal(changed.source.id, "19");
  changed.selectSource("19");
  assert.deepEqual(selectedSource, { context: "1:2:DV:new", id: "19" });
  appScope = { ...appScope, activeBranchId: 3 };
  assert.equal(useCashAdvanceProcessTracker({ documentType: "DV", documentNo: "DV1", copiedSources: sources }).source.id, "19");
  assert.equal(useCashAdvanceProcessTracker({ documentType: "DV", documentNo: "DV1", copiedSources: [] }).source, undefined);
});

let postedJournal;
mocks.set("@gr8books/frontend/shared/services/api/ApiClient", { ApiClient: { post: async (_url, payload) => {
  postedJournal = payload;
  return { data: { voucher: { id: "3", lines: [], sourceDetails: payload.sourceDetails, status: "DRAFT", currencyCode: "PHP", documentDate: "2026-11-11", remarks: "", createdAt: "", updatedAt: "", transactionNo: "JV3" }, permissions: {} } };
} } });
mocks.set("@gr8books/frontend/shared/generated/api/journal-voucher/journal-voucher", {});
const journalService = loadSource(path.join(sourceRoot, "products/books/services/general-journal/journal-voucher/JournalVoucherService.ts"));
test("JV save excludes local process metadata while retaining posting source references", async () => {
  await journalService.createJournalVoucher({ id: "3", currencyType: "PHP", currencyRate: 1, documentDate: "2026-11-11", remarks: "", transactionNo: "JV3", lines: [], sourceDetails: [{ source: "CV", voucherNo: "CV6", cashAdvanceId: "19", cashAdvanceNo: "CA19", atcTreatment: "None" }], status: "Draft" });
  assert.equal(postedJournal.sourceDetails[0].voucherNo, "CV6");
  assert.equal(postedJournal.sourceDetails[0].source, "CV");
  assert.ok(!("cashAdvanceId" in postedJournal.sourceDetails[0]) && !("cashAdvanceNo" in postedJournal.sourceDetails[0]));
});


const validation = loadSource(path.join(sourceRoot, "products/books/validations/cash-disbursement/cash-advance/CashAdvanceValidation.ts"));
const quickData = loadSource(path.join(sourceRoot, "products/books/data/cash-disbursement/cash-advance/CashAdvanceQuickEntryData.ts"));
const quickValidation = loadSource(path.join(sourceRoot, "products/books/validations/cash-disbursement/cash-advance/CashAdvanceQuickEntryValidation.ts"));
test("arrival submission requires a timestamp while an incomplete draft stays valid", () => {
  const values = { ...dates.createCashAdvanceFormValues(), cashAdvanceTypeId: "4", dueDateBasis: "ACTUAL_ARRIVAL", status: "Saved", expectedEventDate: "2026-11-20" };
  assert.ok(validation.validateCashAdvanceForm(values).expectedEventAt);
  assert.equal(validation.validateCashAdvanceForm({ ...values, expectedEventAt: "2026-11-20T16:30:00.000Z" }).expectedEventAt, undefined);
  assert.equal(validation.validateCashAdvanceForm({ ...values, status: "Draft" }).expectedEventAt, undefined);
});
test("Quick Entry and imports preserve entered arrival time", () => {
  const lookups = { cashAdvanceTypes: [{ value: "4", name: "Travel" }], employees: [{ value: "E1", name: "Employee" }], projects: [], responsibilityCenters: [], paymentMethods: [], banks: [] };
  const row = quickData.createCashAdvanceQuickEntryRow({ cashAdvanceTypeId: "4", requestorCode: "E1", recipientCode: "E1", amount: "100", expectedEventDate: "2026-11-21T00:30" });
  const payload = quickData.mapCashAdvanceQuickEntryRowToDto(row, lookups, "PHP");
  assert.equal(payload.expectedEventAt, "2026-11-20T16:30:00.000Z");
  assert.equal(payload.expectedEventDate, "2026-11-21");
  const record = { cashAdvanceTypeId: "Travel", requestorCode: "E1", recipientCode: "E1", amount: "100", documentDate: "2026-11-20", dateNeeded: "", expectedEventDate: "2026-11-20T16:30:00Z", responsibilityCenter: "", projectName: "", paymentMethod: "", fromBankId: "", toBank: "", toAccountNo: "", particulars: "", remarks: "" };
  assert.equal(quickValidation.mapCashAdvanceQuickEntryImportRows([record], lookups)[0].expectedEventDate, "2026-11-21T00:30");
});

test("pending refund labels the settlement stage Return Fund", () => {
  const stages = ref.createCashAdvanceWorkflowStages(summary({ outcome: null }), "For Refund");
  assert.equal(stages.at(-1).code, "SETTLEMENT");
  assert.equal(stages.at(-1).label, "Return Fund (AR/CR/OR)");
  assert.ok(!stages.at(-1).href);
});

test("pending reimbursement labels the settlement stage Reimbursement", () => {
  const stages = ref.createCashAdvanceWorkflowStages(summary({ outcome: "For Refund" }), "For Reimbursement");
  assert.equal(stages.at(-1).label, "Reimbursement (CV/DV)");
});

test("no pending outcome keeps default stage label", () => {
  assert.equal(ref.createCashAdvanceWorkflowStages(summary({ outcome: null }), null).at(-1).label, "Reimbursement (CV/DV)");
  assert.equal(ref.createCashAdvanceWorkflowStages(summary({ outcome: "For Refund" })).at(-1).label, "Return Fund (AR/CR/OR)");
});

test("existing settlement documents win over pending outcome", () => {
  const stages = ref.createCashAdvanceWorkflowStages(summary({ documents: [release("9", "AR", { purpose: "REFUND" })] }), "For Reimbursement");
  assert.equal(stages.at(-1).references.length, 1);
  assert.notEqual(stages.at(-1).label, "Reimbursement (CV/DV)");
});
