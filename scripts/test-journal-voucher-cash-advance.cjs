/* eslint-disable @typescript-eslint/no-require-imports -- Standalone CommonJS test runner. */
const assert = require("node:assert/strict");
const test = require("node:test");
const fs = require("node:fs");
const path = require("node:path");
const { createRequire } = require("node:module");
const ts = require("typescript");

// Run the actual TypeScript data helpers using the app's source alias.
const sourceRoot = path.resolve(__dirname, "../packages/src");
const modules = new Map();
const sourceMocks = new Map();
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
    if (sourceMocks.has(id)) return sourceMocks.get(id);
    if (!id.startsWith("@gr8books/frontend/")) return localRequire(id);
    const sourcePath = path.join(sourceRoot, id.slice("@gr8books/frontend/".length));
    return loadSource(`${sourcePath}${fs.existsSync(`${sourcePath}.ts`) ? ".ts" : ".tsx"}`);
  }, sourceModule, sourceModule.exports);
  return sourceModule.exports;
}
const { createJournalVoucherDetail, createJournalVoucherLine, getJournalVoucherLiquidationPreview, reconcileJournalVoucherAdvance } =
  loadSource(path.join(sourceRoot, "products/books/data/general-journal/journal-voucher/JournalVoucherData.ts"));

const advance = (employee, amount, voucherNo = "DV001") => createJournalVoucherDetail({
  source: "DV", voucherNo, partyCode: employee, partyName: employee, debit: amount, credit: 0, grossAmount: amount,
});
const expense = (employee, amount) => createJournalVoucherDetail({
  source: "JV", partyCode: employee, partyName: employee, grossAmount: amount, netPayableAmount: amount,
});
const preview = (details) => getJournalVoucherLiquidationPreview(details, []);

test("a 5,000 advance with 4,000 expenses needs a 1,000 return", () => {
  const result = preview([advance("EMP1", 5000), expense("", 4000)]);
  assert.equal(result.refund, 1000);
  assert.equal(result.reimbursement, 0);
});

test("a 5,000 advance with 6,000 expenses needs a 1,000 disbursement", () => {
  const result = preview([advance("EMP1", 5000), expense("", 6000)]);
  assert.equal(result.refund, 0);
  assert.equal(result.reimbursement, 1000);
});

test("exact liquidation and an untouched expense grid need no settlement preview", () => {
  assert.equal(preview([advance("EMP1", 5000), expense("", 5000)]).refund, 0);
  assert.equal(preview([advance("EMP1", 5000), expense("", 5000)]).reimbursement, 0);
  assert.deepEqual(preview([advance("EMP1", 5000)]).employees, []);
});

test("combined releases sum funding once and partial copying uses the copied amount", () => {
  assert.equal(preview([advance("EMP1", 2000), advance("EMP1", 3000, "DV002"), expense("", 6000)]).reimbursement, 1000);
  assert.equal(preview([advance("EMP1", 2000), expense("", 2500)]).reimbursement, 500);
});

test("multiple employees retain separate refunds and disbursements when the CA total is exact", () => {
  const result = preview([advance("EMP1", 5000), advance("EMP2", 5000), expense("EMP1", 4000), expense("EMP2", 6000)]);
  assert.equal(result.refund, 1000);
  assert.equal(result.reimbursement, 1000);
  assert.deepEqual(result.employees.map(({ partyCode, refund, reimbursement }) => ({ partyCode, refund, reimbursement })), [
    { partyCode: "EMP1", refund: 1000, reimbursement: 0 },
    { partyCode: "EMP2", refund: 0, reimbursement: 1000 },
  ]);
});

test("multiple employees require expense assignment without guessing a share", () => {
  for (const employee of ["", "SUPPLIER"]) {
    const result = preview([advance("EMP1", 5000), advance("EMP2", 5000), expense(employee, 6000)]);
    assert.equal(result.requiresEmployeeAssignment, true);
    assert.deepEqual(result.employees, []);
    assert.equal(result.refund, 0);
    assert.equal(result.reimbursement, 0);
  }
});

test("preview uses net payable including VAT and rounds each employee to cents", () => {
  const result = preview([advance("EMP1", 5000), { ...expense("", 5500), netPayableAmount: 5450.9 }]);
  assert.equal(result.reimbursement, 450.9);
  assert.equal(preview([advance("EMP1", 0.1), advance("EMP1", 0.2, "DV002"), expense("", 0.3)]).refund, 0);
});

test("employee reconciliation preserves separate payable accounts and release references", () => {
  const reconcile = (employee, amount, payableCode) => {
    const release = createJournalVoucherLine(1, { id: `release-${employee}`, partyCode: employee, refNo: "DV:DV001", accountCode: "ADV", credit: 5000 });
    const spending = createJournalVoucherLine(2, { id: `expense-${employee}`, partyCode: employee, debit: amount, accountCode: "EXP" });
    return reconcileJournalVoucherAdvance([release, spending], [release], { accountCode: payableCode, accountTitle: "Employee Payable" });
  };
  const employee1 = reconcile("EMP1", 4000, "PAY1");
  const employee2 = reconcile("EMP2", 6000, "PAY2");
  assert.equal(employee1.find((line) => line.refNo === "DV:DV001").credit, 4000);
  assert.equal(employee2.find((line) => line.refNo === "DV:DV001").credit, 5000);
  assert.equal(employee2.find((line) => line.accountCode === "PAY2").credit, 1000);
  assert.equal(employee1.some((line) => line.accountCode === "PAY1"), false);
  for (const lines of [employee1, employee2]) {
    assert.equal(lines.reduce((sum, line) => sum + line.debit - line.credit, 0), 0);
  }
});

const { validateJournalVoucherForm } = loadSource(path.join(sourceRoot, "products/books/validations/general-journal/journal-voucher/JournalVoucherValidation.ts"));
const { createJournalVoucherInitialFormValues } = loadSource(path.join(sourceRoot, "products/books/data/general-journal/journal-voucher/JournalVoucherData.ts"));
const form = (details) => ({
  ...createJournalVoucherInitialFormValues(), transactionNo: "JV001", sourceDetails: details,
  lines: [createJournalVoucherLine(1, { accountCode: "EXP", accountTitle: "Expense", debit: 100 }),
    createJournalVoucherLine(2, { accountCode: "ADV", accountTitle: "Employee Advance", credit: 100 })],
});

test("amount-only expense identifies the Account Name field and its message", () => {
  const row = { ...expense("", 100), id: "expense-1" };
  const errors = validateJournalVoucherForm(form([row]));
  assert.equal(errors.detailErrors[row.id].transactionDetail, "Select an Account Name with a posting account.");
  assert.equal(errors.sourceDetails, "Complete the highlighted Transaction Details fields.");
});

test("an account without an amount identifies the amount field", () => {
  const row = { ...expense("", 0), id: "expense-1", accountCode: "EXP", accountTitle: "Expense" };
  const errors = validateJournalVoucherForm(form([row]));
  assert.equal(errors.detailErrors[row.id].grossAmount, "Enter a non-zero amount.");
});

test("a copied advance with no expenses highlights its first empty detail row", () => {
  const row = createJournalVoucherDetail({ id: "expense-1" });
  const errors = validateJournalVoucherForm(form([advance("EMP1", 100), row]));
  assert.ok(errors.detailErrors[row.id].transactionDetail);
  assert.ok(errors.detailErrors[row.id].grossAmount);
});

test("employee assignment errors point to the offending Party Name cell", () => {
  const row = { ...expense("SUPPLIER", 100), id: "expense-1", accountCode: "EXP", accountTitle: "Expense" };
  const errors = validateJournalVoucherForm(form([advance("EMP1", 50), advance("EMP2", 50), row]));
  assert.match(errors.detailErrors[row.id].partyName, /matching cash advance employee/);
});

test("valid expenses allow optional party names, negative amounts and a trailing blank row", () => {
  for (const amount of [100, -100]) {
    const row = { ...expense("", amount), accountCode: "EXP", accountTitle: "Expense" };
    assert.deepEqual(validateJournalVoucherForm(form([row, createJournalVoucherDetail()])), {});
  }
});

test("legacy detail debit and credit amounts remain valid", () => {
  const row = { ...expense("", 0), accountCode: "EXP", accountTitle: "Expense", debit: 100 };
  assert.deepEqual(validateJournalVoucherForm(form([row])), {});
});

test("drafts allow incomplete rows and still validate header fields", () => {
  const values = { ...form([expense("", 0)]), status: "Draft", lines: [] };
  assert.deepEqual(validateJournalVoucherForm(values), {});
  assert.equal(validateJournalVoucherForm({ ...values, currencyType: "" }).currencyType, "Select a currency.");
});

test("invalid accounting entries include the actual validation messages", () => {
  const values = form([]);
  values.lines[0].accountCode = "";
  assert.match(validateJournalVoucherForm(values).lines, /Accounting row 1: Enter an account code/);
});

test("receipt process buttons without links have the same hover style as linked steps", () => {
  const React = require("react");
  const { renderToStaticMarkup } = require("react-dom/server");
  sourceMocks.set("next/link", ({ children, ...props }) => React.createElement("a", props, children));
  sourceMocks.set("@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu", { ModuleActionMenu: () => null });
  const { ModuleTransactionTracker } = loadSource(path.join(sourceRoot, "products/books/ui/transaction-screen/ModuleTransactionTracker.tsx"));
  for (const code of ["AR", "OR", "CR"]) {
    const html = renderToStaticMarkup(React.createElement(ModuleTransactionTracker, {
      steps: [{ code, label: "Return receipt" }], currentStep: "JV", onStepClick: () => {},
    }));
    assert.match(html, /cursor-pointer transition hover:bg-skyblue\/8/);
    assert.match(html, /<button/);
  }
});

test("save controls request validation and confirmation before writing, preserving the receipt destination", async () => {
  const React = require("react");
  const { renderToStaticMarkup } = require("react-dom/server");
  let saveButton;
  let dialogs = [];
  const alias = "@gr8books/frontend/";
  sourceMocks.set(`${alias}products/books/data/general-journal/journal-voucher/JournalVoucherCopyFromData`, { JournalVoucherCopySources: [] });
  sourceMocks.set(`${alias}shared/ui/modules/screen-elements/ModuleHeader`, {
    ModuleHeader: ({ actions }) => React.createElement(React.Fragment, null, actions), moduleHeaderActionClassNames: {},
  });
  sourceMocks.set(`${alias}shared/ui/modules/action-controls/ModuleActionButton`, { ModuleActionButton: (props) => { saveButton = props; return null; } });
  sourceMocks.set(`${alias}shared/ui/modules/action-controls/ModuleDraftDiscardAction`, { ModuleDraftDiscardAction: () => null });
  sourceMocks.set(`${alias}shared/ui/reports/ReportPreview`, { ReportPreviewAction: () => null });
  sourceMocks.set(`${alias}products/books/ui/transactions/copy-from/TransactionCopyFromDropdown`, { TransactionCopyFromDropdown: () => null });
  sourceMocks.set(`${alias}shared/ui/dialogs/AppDialog`, { AppDialog: (props) => { dialogs.push(props); return null; } });
  const { JournalVoucherActionHeader } = loadSource(path.join(sourceRoot, "products/books/ui/general-journal/journal-voucher/action/JournalVoucherActionHeader.tsx"));
  const requests = [];
  const writes = [];
  const page = {
    mode: "add", values: { transactionNo: "JV001", status: "Draft" }, copyFromRecords: [],
    requestSave: (...args) => requests.push(args), saveVoucher: (...args) => writes.push(args),
  };
  renderToStaticMarkup(React.createElement(JournalVoucherActionHeader, { page }));
  saveButton.onAction();
  saveButton.menuItems[0].onSelect();
  assert.deepEqual(requests, [["For Approval"], ["Draft"]]);
  assert.deepEqual(writes, []);
  assert.equal(dialogs.some((dialog) => dialog.isOpen), false);
  dialogs = [];
  page.saveConfirmation = { status: "For Approval", nextReceiptHref: "/receipt/add?sourceCaNo=CA001" };
  renderToStaticMarkup(React.createElement(JournalVoucherActionHeader, { page }));
  const saveDialog = dialogs.find((dialog) => dialog.isOpen);
  await saveDialog.onConfirm();
  assert.deepEqual(writes, [["For Approval", page.saveConfirmation.nextReceiptHref]]);
});

// Cash Advance Liquidation Summary (A released, B previously liquidated, C current).
const { createJournalVoucherLiquidationSummary } =
  loadSource(path.join(sourceRoot, "products/books/data/general-journal/journal-voucher/JournalVoucherLiquidationSummaryData.ts"));
const { getJournalVoucherOverLiquidationWarning, getJournalVoucherUnderLiquidationWarning } =
  loadSource(path.join(sourceRoot, "products/books/constants/general-journal/journal-voucher/JournalVoucherConstants.ts"));
const postedJv = (id, number, amount, status = "Posted", documentDate = "2026-11-05") =>
  ({ id, number, documentDate, status, amount, sourceType: "DV", sourceDocumentId: "D6" });
const liquidationSettlement = (journalVouchers = [postedJv("J998", "JV000998", "1500")]) => ({
  transactionNo: "CA000006", documentDate: "2026-11-11", currencyCode: "PHP",
  amounts: { released: "8000", liquidated: "1500" }, journalVouchers,
});
const summarize = (overrides = {}) => createJournalVoucherLiquidationSummary({
  settlement: liquidationSettlement(),
  cashAdvance: { id: "6", transNo: "CA000006", partyName: "Anjomar Topacio", cashAdvanceTypeName: "On-site Visit", documentDate: "2026-11-11", liquidationDueDate: "2026-11-13" },
  currentJournalVoucherNo: "JVTMP-000001", currentJournalVoucherDate: "2026-11-11", currentLiquidation: 0,
  ...overrides,
});

test("partial liquidation matches the mockup", () => {
  const s = summarize({ currentLiquidation: 3500 });
  assert.equal(s.released, 8000); assert.equal(s.previouslyLiquidated, 1500);
  assert.equal(s.currentLiquidation, 3500); assert.equal(s.totalLiquidated, 5000);
  assert.equal(s.remaining, 3000); assert.equal(s.overLiquidated, 0);
  assert.equal(s.state, "Partially Liquidated"); assert.equal(s.pendingOutcome, "For Refund");
  assert.equal(s.employeeName, "Anjomar Topacio"); assert.equal(s.cashAdvanceType, "On-site Visit");
  assert.equal(s.liquidationDueDate, "2026-11-13");
  assert.deepEqual(s.history.map((r) => [r.documentNo, r.amount, r.isCurrent]), [["JV000998 (Liquidation)", 1500, false], ["This JV (Current)", 3500, true]]);
});

test("over-liquidation matches the mockup", () => {
  const s = summarize({ currentLiquidation: 7500 });
  assert.equal(s.totalLiquidated, 9000); assert.equal(s.overLiquidated, 1000); assert.equal(s.remaining, 0);
  assert.equal(s.state, "Over-Liquidated"); assert.equal(s.pendingOutcome, "For Reimbursement");
});

test("exact liquidation", () => {
  const s = summarize({ currentLiquidation: 6500 });
  assert.equal(s.state, "Fully Liquidated"); assert.equal(s.pendingOutcome, null);
  assert.equal(s.remaining, 0); assert.equal(s.overLiquidated, 0);
});

test("current JV is excluded from previously liquidated", () => {
  const s = summarize({ currentJournalVoucherId: "J998", currentJournalVoucherNo: "JV000998", currentLiquidation: 1500 });
  assert.equal(s.previouslyLiquidated, 0); assert.equal(s.history.length, 1); assert.equal(s.history[0].isCurrent, true);
});

test("only posted journal vouchers count as previously liquidated", () => {
  const s = summarize({
    settlement: liquidationSettlement([postedJv("J998", "JV000998", "1500"), postedJv("J1", "JV1", "1000", "Cancelled"),
      postedJv("J2", "JV2", "1000", "Disapproved"), postedJv("J3", "JV3", "1000", "Draft"), postedJv("J4", "JV4", null)]),
    currentLiquidation: 100,
  });
  assert.equal(s.previouslyLiquidated, 1500); assert.equal(s.history.length, 2);
});

test("empty expenses give remaining equal to available", () => {
  const s = summarize({ currentLiquidation: 0 });
  assert.equal(s.remaining, 6500); assert.equal(s.state, "Partially Liquidated"); assert.equal(s.history.at(-1).amount, 0);
});

test("summary is null without settlement", () => {
  assert.equal(summarize({ settlement: null }), null);
  assert.equal(summarize({ settlement: undefined }), null);
});

test("summary falls back to settlement CA fields without the CA record", () => {
  const s = summarize({ cashAdvance: null, currentLiquidation: 3500 });
  assert.equal(s.cashAdvanceNo, "CA000006"); assert.equal(s.cashAdvanceDate, "2026-11-11"); assert.equal(s.employeeName, "");
});

test("liquidation warnings use the mockup copy", () => {
  assert.equal(getJournalVoucherOverLiquidationWarning("1,000.00"), "Liquidation amount exceeds available CA balance by 1,000.00. Please reduce the liquidation amount or record the excess under the proper reimbursement/expense workflow.");
  assert.equal(getJournalVoucherUnderLiquidationWarning("3,000.00"), "Remaining unliquidated CA of 3,000.00. Liquidate the remaining balance or return the unused fund through the Return Fund workflow.");
});

test("liquidation summary section shows the over-liquidation warning, formula and ledger link", () => {
  const React = require("react");
  const { renderToStaticMarkup } = require("react-dom/server");
  const { JournalVoucherLiquidationSummarySection } = loadSource(path.join(sourceRoot, "products/books/ui/general-journal/journal-voucher/action/JournalVoucherLiquidationSummarySection.tsx"));
  const render = (props) => renderToStaticMarkup(React.createElement(JournalVoucherLiquidationSummarySection, { number: 5, currency: "PHP", isLoading: false, isError: false, onRetry: () => {}, ...props }));
  const over = render({ summary: summarize({ currentLiquidation: 7500 }) });
  assert.ok(over.includes("Cash Advance Liquidation Summary"));
  assert.ok(over.includes("Liquidation amount exceeds available CA balance by 1,000.00."));
  assert.ok(over.includes("Over-Liquidated Amount = (Previously Liquidated + Current Liquidation) - Total CA Released"));
  assert.ok(over.includes("(1,500.00 + 7,500.00) - 8,000.00 = 1,000.00"));
  assert.ok(over.includes("Total Liquidated (B + C)") && over.includes("9,000.00"));
  assert.match(over, /href="[^"]*\/view\/6#ca-accounting-entries"/);
  assert.ok(over.includes("View CA Ledger") && over.includes("11 Nov 2026") && over.includes("13 Nov 2026"));
  const under = render({ summary: summarize({ currentLiquidation: 3500 }) });
  assert.ok(under.includes("Remaining unliquidated CA of 3,000.00."));
  assert.ok(under.includes("Remaining Unliquidated CA") && under.includes("Partially Liquidated") && under.includes("This JV (Current)"));
  assert.ok(!under.includes("Over-Liquidated Amount ="));
  const exact = render({ summary: summarize({ currentLiquidation: 6500 }) });
  assert.ok(exact.includes("Fully Liquidated"));
  assert.ok(!exact.includes("Remaining unliquidated CA of") && !exact.includes("exceeds available CA balance"));
});

test("liquidation summary section shows loading and retry instead of zero balances", () => {
  const React = require("react");
  const { renderToStaticMarkup } = require("react-dom/server");
  const { JournalVoucherLiquidationSummarySection } = loadSource(path.join(sourceRoot, "products/books/ui/general-journal/journal-voucher/action/JournalVoucherLiquidationSummarySection.tsx"));
  const render = (props) => renderToStaticMarkup(React.createElement(JournalVoucherLiquidationSummarySection, { number: 5, currency: "PHP", summary: null, onRetry: () => {}, ...props }));
  const loading = render({ isLoading: true, isError: false });
  assert.ok(loading.includes("Loading Cash Advance liquidation summary") && !loading.includes("0.00"));
  const failed = render({ isLoading: false, isError: true });
  assert.ok(failed.includes("Could not load Cash Advance liquidation summary") && failed.includes("Retry") && !failed.includes("0.00"));
});

test("expenses to liquidate hide copied employee advance rows only in the Cash Advance process", () => {
  const { getJournalVoucherVisibleDetails } = loadSource(path.join(sourceRoot, "products/books/data/general-journal/journal-voucher/JournalVoucherLiquidationSummaryData.ts"));
  const details = [advance("EMP1", 8000), { ...advance("EMP1", 2000, "CV002"), source: "CV" }, expense("", 1000), expense("", 500)];
  assert.deepEqual(getJournalVoucherVisibleDetails(details, true).map((detail) => detail.source), ["JV", "JV"]);
  assert.equal(getJournalVoucherVisibleDetails(details, false), details);
});
