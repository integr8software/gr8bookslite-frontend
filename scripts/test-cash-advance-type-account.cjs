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

const { applyCashAdvanceTypeAccount } = loadSource(path.join(sourceRoot, "products/books/data/cash-disbursement/cash-advance/CashAdvanceAccountData.ts"));
const { validateCashAdvanceTypeForm } = loadSource(path.join(sourceRoot, "products/books/validations/financial-maintenance/cash-advance-type/CashAdvanceTypeValidation.ts"));
const { validateCashAdvanceTypeImportRows } = loadSource(path.join(sourceRoot, "products/books/validations/financial-maintenance/cash-advance-type/CashAdvanceTypeImportValidation.ts"));
const account = { disbursementTypeId: "6", accountCode: "1130", accountTitle: "Advances to Employees" };

test("type account replaces the conflicting account without changing the recipient or amount", () => {
  const values = { disbursementTypeId: "999", accountCode: "wrong", accountTitle: "wrong", partyCode: "EMP1", partyName: "Ana Reyes", amount: "100" };
  const next = applyCashAdvanceTypeAccount(values, account);
  assert.equal(next.disbursementTypeId, "6");
  assert.equal(next.accountTitle, "Advances to Employees");
  assert.equal(next.partyCode, "EMP1");
  assert.equal(next.partyName, "Ana Reyes");
  assert.equal(next.amount, "100");
  assert.equal(values.disbursementTypeId, "999");
  assert.equal(applyCashAdvanceTypeAccount(next, account), next);
  const changedEmployee = { ...next, partyCode: "EMP3" };
  assert.equal(applyCashAdvanceTypeAccount(changedEmployee, account).disbursementTypeId, "6");
});

test("type maintenance requires an advance account", () => {
  const draft = { code: "", name: "Travel", description: "", advanceDisbursementTypeId: null, liquidationTermId: null, limitText: "", dueDateBasis: null, defaultPaymentTypeId: null, status: "ACTIVE" };
  assert.deepEqual(validateCashAdvanceTypeForm(draft, { requireCode: false }), { success: false, error: "Select an Advance Account." });
  assert.equal(validateCashAdvanceTypeForm({ ...draft, advanceDisbursementTypeId: "6" }, { requireCode: false }).success, true);
});

test("imports resolve a unique eligible mapping by name or ID", () => {
  const lookups = { existing: [], terms: [], paymentTypes: [], numberingMode: "Auto", advanceAccounts: [{ value: "6", name: "Advances To Employees" }] };
  const row = { id: "1", rowNumber: 1, values: { code: "", name: "Travel", description: "", liquidationTerm: "", limit: "", dueDateBasis: "", defaultPaymentMethod: "", status: "ACTIVE", advanceAccount: "Advances To Employees" } };
  assert.equal(validateCashAdvanceTypeImportRows([row], lookups)[0].value.advanceDisbursementTypeId, "6");
  assert.equal(validateCashAdvanceTypeImportRows([{ ...row, values: { ...row.values, advanceAccount: "6" } }], lookups)[0].value.advanceDisbursementTypeId, "6");
  assert.ok(validateCashAdvanceTypeImportRows([{ ...row, values: { ...row.values, advanceAccount: "Travel Expense" } }], lookups)[0].cellErrors.advanceAccount);
  assert.ok(validateCashAdvanceTypeImportRows([row], { ...lookups, advanceAccounts: [...lookups.advanceAccounts, { value: "7", name: "Advances To Employees" }] })[0].cellErrors.advanceAccount);
});

sourceMocks.set("@gr8books/frontend/products/books/data/navigation/ModuleCatalogData", { MODULE_ROUTE_MAP: { PM: "/books/party-management" } });
const partyColumns = loadSource(path.join(sourceRoot, "products/books/constants/party-management/PartyManagementConstants.ts"));
test("party imports and exports exclude employee advance defaults without shifting payable data", () => {
  assert.equal(partyColumns.PartyImportTemplateHeaders.some((header) => header.includes("Employee Advance")), false);
  assert.equal(partyColumns.PartyImportTemplateHeaders[partyColumns.PartyImportDefaultColumnIndexes.employeePayableAccount], "Default Employee Payable Account Title");
  assert.equal(partyColumns.PartyImportTemplateHeaders[partyColumns.PartyImportDefaultColumnIndexes.cashAdvanceLimit], "Cash Advance Limit");
  assert.equal(partyColumns.PartyInformationExportColumns.some((column) => column.value === "employeeAdvanceAccount"), false);
});

const React = require("react");
let context;
sourceMocks.set("react", { ...React, useState(initialValue) {
  const active = context;
  const index = active.index++;
  if (!(index in active.states)) active.states[index] = initialValue;
  return [active.states[index], (value) => {
    active.states[index] = typeof value === "function" ? value(active.states[index]) : value;
  }];
} });
sourceMocks.set("@tanstack/react-query", { useQuery: () => context.query });
sourceMocks.set("react-hot-toast", { error: (message) => context.errors.push(message) });
sourceMocks.set("@gr8books/frontend/products/books/hooks/financial-maintenance/disbursement-type/useDisbursementType", {
  useDisbursementTypeStore: (selector) => selector({ permissions: { canCreate: context.canCreate } }),
});
sourceMocks.set("@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceApi", { fetchCashAdvanceDisbursementTypeOptions: () => {} });
const { useCashAdvanceTypeAdvanceAccount } = loadSource(path.join(sourceRoot, "products/books/hooks/financial-maintenance/cash-advance-type/useCashAdvanceTypeAdvanceAccount.ts"));
const expense = { disbursementTypeId: "7", disbursementTypeName: "Travel", accountCode: "5010", accountTitle: "Travel Expense" };

function accountHarness(overrides = {}) {
  const active = {
    states: [], index: 0, errors: [], canCreate: true,
    draft: { name: "Business Trip", description: "Keep my notes", limitText: "2,000.00", advanceDisbursementTypeId: "6", advanceDisbursementTypeName: "Employee Advances", advanceAccountCode: "1130", advanceAccountTitle: "Advances to Employees" },
    query: { data: [{ ...account, disbursementTypeName: "Employee Advances" }, expense], isError: false, refetch: async () => ({ data: [expense], isError: false }) },
    ...overrides,
  };
  active.setDraft = (value) => { active.draft = typeof value === "function" ? value(active.draft) : value; };
  active.render = (isReadonly = false) => {
    context = active;
    active.index = 0;
    return useCashAdvanceTypeAdvanceAccount({ draft: active.draft, setDraft: active.setDraft, isReadonly });
  };
  return active;
}

test("selecting any linked Disbursement Type fills its account title and clearing removes its mapping", () => {
  const harness = accountHarness();
  harness.render().selectAccount("7");
  assert.deepEqual(harness.draft, { name: "Business Trip", description: "Keep my notes", limitText: "2,000.00", advanceDisbursementTypeId: "7", advanceDisbursementTypeName: "Travel", advanceAccountCode: "5010", advanceAccountTitle: "Travel Expense" });
  harness.render().selectAccount("");
  for (const field of ["advanceDisbursementTypeId", "advanceDisbursementTypeName", "advanceAccountCode", "advanceAccountTitle"]) assert.equal(harness.draft[field], null);
});

test("Add Disbursement Type opens and cancels without changing the parent draft", () => {
  const harness = accountHarness();
  const before = harness.draft;
  harness.render().openDialog();
  assert.equal(harness.render().isDialogOpen, true);
  harness.render().closeDialog();
  assert.equal(harness.render().isDialogOpen, false);
  assert.equal(harness.draft, before);
});

test("successful creation refreshes and selects the saved type without overwriting later draft edits", async () => {
  let resolveRefresh;
  const harness = accountHarness({ query: { data: [], refetch: () => new Promise((resolve) => { resolveRefresh = resolve; }) } });
  harness.render().openDialog();
  const saved = harness.render().handleSaved({ id: "7" });
  assert.equal(harness.render().isDialogOpen, false);
  harness.draft = { ...harness.draft, description: "Edited while refreshing" };
  resolveRefresh({ data: [expense], isError: false });
  await saved;
  assert.equal(harness.draft.advanceDisbursementTypeId, "7");
  assert.equal(harness.draft.advanceAccountTitle, "Travel Expense");
  assert.equal(harness.draft.name, "Business Trip");
  assert.equal(harness.draft.description, "Edited while refreshing");
  assert.deepEqual(harness.errors, []);
});

test("refresh failures and ineligible saved types preserve the selection without retrying creation", async () => {
  for (const result of [{ isError: true, error: new Error("Offline"), data: [expense] }, { isError: false, data: [] }]) {
    let refreshes = 0;
    const harness = accountHarness({ query: { data: [], refetch: async () => { refreshes++; return result; } } });
    const before = harness.draft;
    await harness.render().handleSaved({ id: "7" });
    assert.equal(harness.draft, before);
    assert.equal(refreshes, 1);
    assert.equal(harness.errors.length, 1);
    assert.match(harness.errors[0], /Disbursement Type saved, but/);
  }
});

test("read-only mode and missing create permission prevent adding; saved snapshots survive unavailable lookups", () => {
  const harness = accountHarness({ canCreate: false, query: { data: [], isError: true } });
  const before = harness.draft;
  let state = harness.render();
  assert.equal(state.canAdd, false);
  state.openDialog();
  assert.equal(harness.render().isDialogOpen, false);
  assert.deepEqual(state.options, [{ value: "6", name: "Employee Advances", label: "1130" }]);
  state.selectAccount("6");
  assert.equal(harness.draft, before);
  harness.canCreate = true;
  state = harness.render(true);
  state.openDialog();
  state.selectAccount("");
  assert.equal(harness.render(true).isDialogOpen, false);
  assert.equal(harness.draft, before);
});

const Dropdown = () => null;
const DisbursementDialog = () => null;
sourceMocks.set("@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown", { AppAdvancedDropdown: Dropdown });
sourceMocks.set("@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea", { AppLimitedTextarea: () => null });
sourceMocks.set("@gr8books/frontend/shared/ui/form-controls/AppSwitch", { AppSwitch: () => null });
sourceMocks.set("@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField", { FormField: () => null });
sourceMocks.set("@gr8books/frontend/products/books/ui/financial-maintenance/disbursement-type/DisbursementTypeQuickAddDialog", { DisbursementTypeQuickAddDialog: DisbursementDialog });
sourceMocks.set("@gr8books/frontend/products/books/hooks/financial-maintenance/terms-maintenance/useTermDropdownOptions", { useTermDropdownOptions: () => ({ options: [], permissions: { canCreate: false } }) });
sourceMocks.set("@gr8books/frontend/products/books/ui/financial-maintenance/terms-maintenance/TermsMaintenanceQuickAddDialog", { TermsMaintenanceQuickAddDialog: () => null });
sourceMocks.set("@gr8books/frontend/products/books/hooks/financial-maintenance/payment-type/usePaymentTypeLookup", { usePaymentTypeLookup: () => ({ data: [] }) });
sourceMocks.set("@gr8books/frontend/products/books/hooks/financial-maintenance/payment-type/usePaymentType", { usePaymentTypeStore: (selector) => selector({ permissions: { canCreate: false } }) });
sourceMocks.set("@gr8books/frontend/products/books/ui/financial-maintenance/payment-type/PaymentTypeQuickAddDialog", { PaymentTypeQuickAddDialog: () => null });
const { CashAdvanceTypeFields } = loadSource(path.join(sourceRoot, "products/books/ui/financial-maintenance/cash-advance-type/CashAdvanceTypeFields.tsx"));
function fieldElements(harness, mode = "add") {
  context = harness;
  harness.index = 0;
  const elements = [];
  function visit(node) {
    if (!node || typeof node !== "object") return;
    elements.push(node);
    React.Children.forEach(node.props?.children, visit);
  }
  visit(CashAdvanceTypeFields({ draft: harness.draft, setDraft: harness.setDraft, mode, numberingMode: "Auto" }));
  return elements;
}

test("fields wire the Add action to the full dialog and keep Account Title read-only", async () => {
  const harness = accountHarness();
  let elements = fieldElements(harness);
  const dropdown = elements.find((node) => node.type === Dropdown && node.props.placeholder === "Select Advance Account");
  assert.equal(dropdown.props.addAction.label, "Add Disbursement Type");
  dropdown.props.addAction.onClick();
  elements = fieldElements(harness);
  const dialog = elements.find((node) => node.type === DisbursementDialog);
  assert.equal(dialog.props.isOpen, true);
  await dialog.props.onSaved({ id: "7" });
  elements = fieldElements(harness);
  assert.equal(elements.some((node) => node.type === DisbursementDialog), false);
  assert.ok(elements.some((node) => node.type === "input" && node.props.value === "Travel Expense" && node.props.readOnly));
  const viewDropdown = fieldElements(harness, "view").find((node) => node.type === Dropdown && node.props.placeholder === "Select Advance Account");
  assert.equal(viewDropdown.props.addAction, undefined);
  harness.canCreate = false;
  const restrictedDropdown = fieldElements(harness, "edit").find((node) => node.type === Dropdown && node.props.placeholder === "Select Advance Account");
  assert.equal(restrictedDropdown.props.addAction, undefined);
});

test("lookup failure provides a retry that only reloads Advance Accounts", () => {
  let retries = 0;
  const harness = accountHarness({ query: { data: [], isError: true, refetch: () => { retries++; } } });
  const elements = fieldElements(harness);
  const retry = elements.find((node) => node.type === "button" && node.props.children === "Unable to load Advance Accounts. Retry");
  assert.ok(retry);
  retry.props.onClick();
  assert.equal(retries, 1);
});
