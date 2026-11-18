/* eslint-disable @typescript-eslint/no-require-imports -- Standalone CommonJS regression runner. */
const assert = require("node:assert/strict");
const test = require("node:test");
const fs = require("node:fs");
const path = require("node:path");
const { createRequire } = require("node:module");
const ts = require("typescript");
const React = require("react");
const TanStack = require("@tanstack/react-table");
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

let active;
const sameDeps = (left, right) => left && right && left.length === right.length && left.every((value, index) => Object.is(value, right[index]));
const reactMock = {
  ...React,
  useState(initial) {
    const instance = active;
    const index = instance.index++;
    if (!(index in instance.states)) instance.states[index] = typeof initial === "function" ? initial() : initial;
    return [instance.states[index], (value) => { instance.states[index] = typeof value === "function" ? value(instance.states[index]) : value; }];
  },
  useMemo(factory, deps) {
    const index = active.index++;
    if (!sameDeps(active.memos[index]?.deps, deps)) active.memos[index] = { deps, value: factory() };
    return active.memos[index].value;
  },
  useEffect(effect, deps) {
    const index = active.index++;
    if (!sameDeps(active.effects[index]?.deps, deps)) {
      const previous = active.effects[index];
      active.effects[index] = { deps, run: effect, cleanup: previous?.cleanup };
      active.pending.push(index);
    }
  },
  useRef(value) { return reactMock.useMemo(() => ({ current: value }), []); },
};
mocks.set("react", reactMock);
mocks.set("react-dom", { createPortal: (node) => node });
mocks.set("@tanstack/react-query", { useQuery: () => active.query });
mocks.set("@tanstack/react-table", { ...TanStack, useReactTable: (options) => options });
mocks.set("@gr8books/frontend/products/books/data/navigation/ModuleCatalogData", { MODULE_ROUTE_MAP: { CATM: "/books/financial-maintenance/cash-advance-type" } });
mocks.set("@gr8books/frontend/platform/hooks/auth/useAuthProfileQuery", { useAuthProfileQuery: () => ({ data: { user: { id: active.userId }, activeCompanyId: active.companyId } }) });
mocks.set("@gr8books/frontend/platform/hooks/app-shell/app/useAppStore", { useAppStore: (selector) => selector({ accessToken: "test" }) });
mocks.set("@gr8books/frontend/shared/services/table-preferences/TablePreferencesApi", {
  fetchTablePreference: async () => null,
  saveTablePreference: async (moduleKey, configuration) => { active.saved.push({ moduleKey, configuration }); },
});
mocks.set("@gr8books/frontend/shared/ui/modules/feedback/ModuleTooltip", { ModuleTooltip: () => null });
mocks.set("next/navigation", { usePathname: () => "/books/financial-maintenance/cash-advance-type" });
mocks.set("@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableBody", { ModuleTableBody: () => null });
mocks.set("@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTablePagination", { ModuleTablePagination: () => null });
mocks.set("@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableSyncStatus", { ModuleTableSyncStatus: () => null });
const constants = loadSource(path.join(sourceRoot, "products/books/constants/financial-maintenance/cash-advance-type/CashAdvanceTypeConstants.ts"));
const { useCashAdvanceTypesTable } = loadSource(path.join(sourceRoot, "products/books/hooks/financial-maintenance/cash-advance-type/useCashAdvanceTypesTable.ts"));
const { useTablePreferences } = loadSource(path.join(sourceRoot, "shared/hooks/table-preferences/useTablePreferences.ts"));
const { ModuleTableHeader } = loadSource(path.join(sourceRoot, "shared/ui/modules/record-list-tables/ModuleTableHeader.tsx"));
const { ModuleTable } = loadSource(path.join(sourceRoot, "shared/ui/modules/record-list-tables/ModuleTable.tsx"));
const { ModuleTableColumnVisibilityButton } = loadSource(path.join(sourceRoot, "shared/ui/modules/record-list-tables/ModuleTableColumnVisibilityButton.tsx"));
const { normalizeTableColumnSizing } = loadSource(path.join(sourceRoot, "shared/validations/table-preferences/TableColumnSizingValidation.ts"));
const { fitModuleTableColumnWidths } = loadSource(path.join(sourceRoot, "shared/data/module/ModuleTableColumnSizingData.ts"));

function harness(overrides = {}) {
  const instance = { index: 0, states: [], memos: [], effects: [], pending: [], saved: [], userId: 7, companyId: 3, query: { isFetched: true, data: null }, ...overrides };
  instance.render = (render) => { active = instance; instance.index = 0; return render(); };
  instance.flush = () => {
    active = instance;
    for (const index of instance.pending.splice(0)) {
      const effect = instance.effects[index];
      effect.cleanup?.();
      effect.cleanup = effect.run();
    }
  };
  return instance;
}
const preferenceOptions = {
  defaultColumnOrder: constants.CashAdvanceTypeDefaultColumnOrder,
  defaultColumnSizing: constants.CashAdvanceTypeDefaultColumnSizing,
  defaultColumnVisibility: constants.CashAdvanceTypeDefaultColumnVisibility,
  defaultSorting: constants.CashAdvanceTypeDefaultSorting,
  moduleKey: "system-administration:cash-advance-types:v4",
  storageKey: "gr8booksneo:cash-advance-types:table-preferences:v3",
};
function makeTable(options = {}) {
  let state;
  const table = TanStack.createTable({
    data: [{ name: "Travel", liquidationTermName: "7 Days", limit: 2000, status: "ACTIVE" }],
    columns: constants.CashAdvanceTypeTableColumns,
    defaultColumn: { minSize: 80, maxSize: 1200 },
    enableColumnResizing: true, columnResizeMode: "onChange",
    initialState: { columnOrder: constants.CashAdvanceTypeDefaultColumnOrder, columnVisibility: constants.CashAdvanceTypeDefaultColumnVisibility },
    getCoreRowModel: TanStack.getCoreRowModel(),
    onStateChange(updater) {
      state = typeof updater === "function" ? updater(state) : updater;
      table.setOptions((previous) => ({ ...previous, state }));
    },
    ...options,
  });
  state = table.initialState;
  table.setOptions((previous) => ({ ...previous, state }));
  return table;
}
function nodes(tree) {
  const result = [];
  function visit(node) {
    if (!node || typeof node !== "object") return;
    result.push(node);
    React.Children.forEach(node.props?.children, visit);
  }
  visit(tree);
  return result;
}

function fittedWidths(table, width) {
  return fitModuleTableColumnWidths(table.getVisibleLeafColumns().map((column) => ({
    id: column.id, width: column.getSize(), minWidth: column.columnDef.minSize,
    preserveWidth: column.columnDef.meta?.preserveWidth,
  })), width);
}

test("default columns fit the panel exactly, without overflow or trailing gaps", () => {
  const table = makeTable();
  for (const panelWidth of [488, 620, 937, 938, 1100, 1793]) {
    const widths = fittedWidths(table, panelWidth);
    assert.equal(Object.values(widths).reduce((sum, width) => sum + width, 0), panelWidth);
    assert.equal(widths.actions, 168);
    for (const column of table.getVisibleLeafColumns()) assert.ok(widths[column.id] >= column.columnDef.minSize);
  }
});

test("resized columns consume spare space and fit oversized saved widths", () => {
  const table = makeTable();
  for (const name of [80, 160, 600, 1200]) {
    table.setColumnSizing({ name });
    for (const panelWidth of [620, 1101, 1793]) {
      const widths = fittedWidths(table, panelWidth);
      assert.equal(Object.values(widths).reduce((sum, width) => sum + width, 0), panelWidth);
      assert.equal(widths.actions, 168);
    }
  }
  table.resetColumnSizing();
  assert.equal(Object.values(fittedWidths(table, 1101)).reduce((sum, width) => sum + width, 0), 1101);
});

test("fitting observes container changes without overwriting saved widths", () => {
  const originalObserver = global.ResizeObserver;
  let updateWidth;
  let disconnected = false;
  global.ResizeObserver = class {
    constructor(callback) { updateWidth = callback; }
    observe() {}
    disconnect() { disconnected = true; }
  };
  try {
    const table = makeTable();
    const instance = harness();
    const render = () => nodes(instance.render(() => ModuleTable({
      table, enableColumnResizing: true, useColumnSizing: true, fitColumnsToContainer: true,
      scrollContainerClassName: "overflow-x-auto", minWidthClassName: "min-w-0", renderRow: () => null,
    })));
    let elements = render();
    assert.equal(elements.find((node) => node.type === "table").props.style.width, "100%");
    assert.equal(elements.find((node) => node.type === "table").props.style.minWidth, 0);
    const container = { clientWidth: 620 };
    elements.find((node) => node.type === "div" && node.props.className.includes("overflow-x-auto") && node.props.ref).props.ref.current = container;
    instance.flush();
    for (const width of [620, 1101, 760]) {
      container.clientWidth = width;
      updateWidth();
      elements = render();
      const renderedTable = elements.find((node) => node.type === "table");
      assert.equal(renderedTable.props.style.width, width);
      assert.equal(renderedTable.props.style.minWidth, width);
      assert.equal(elements.filter((node) => node.type === "col").reduce((sum, node) => sum + node.props.style.width, 0), width);
      assert.equal(elements.find((node) => node.type === ModuleTableHeader).props.displayColumnSizing.actions, 168);
      assert.deepEqual(table.getState().columnSizing, {});
    }
    for (const effect of instance.effects) effect?.cleanup?.();
    assert.equal(disconnected, true);
  } finally { global.ResizeObserver = originalObserver; }
});

test("new Cash Advance Type tables show exactly the five requested columns", () => {
  const table = makeTable();
  assert.deepEqual(table.getVisibleLeafColumns().map((column) => column.id), ["name", "liquidationTermName", "limit", "status", "actions"]);
  assert.equal(table.getColumn("actions").getCanHide(), false);
  const instance = harness();
  const options = instance.render(() => useCashAdvanceTypesTable([], "", "", { from: "", to: "" }));
  assert.equal(options.enableColumnResizing, true);
  assert.equal(options.columnResizeMode, "onChange");
  assert.deepEqual(options.initialState.columnVisibility, constants.CashAdvanceTypeDefaultColumnVisibility);
  assert.equal(typeof options.onColumnSizingChange, "function");
});

test("resize handles support keyboard bounds and resetting without changing visibility or sorting", () => {
  const table = makeTable();
  const instance = harness();
  const handles = nodes(instance.render(() => ModuleTableHeader({ table, enableColumnResizing: true }))).filter((node) => node.props?.role === "separator");
  assert.equal(handles.length, 5);
  const nameHandle = handles.find((node) => node.props["aria-label"] === "Resize Cash Advance Type Name");
  const key = (value) => nameHandle.props.onKeyDown({ key: value, preventDefault() {}, stopPropagation() {} });
  key("ArrowRight");
  assert.equal(table.getColumn("name").getSize(), 290);
  table.setColumnSizing({ name: 80 });
  key("ArrowLeft");
  assert.equal(table.getColumn("name").getSize(), 80);
  table.setColumnSizing({ name: 1200 });
  key("ArrowRight");
  assert.equal(table.getColumn("name").getSize(), 1200);
  nameHandle.props.onDoubleClick();
  assert.equal(table.getColumn("name").getSize(), 280);
  assert.deepEqual(table.getState().sorting, []);
  assert.equal(table.getVisibleLeafColumns().length, 5);
  assert.equal(nodes(instance.render(() => ModuleTableHeader({ table }))).some((node) => node.props?.role === "separator"), false);
});

test("actual mouse and touch resize handlers update TanStack column sizes", () => {
  const originalDocument = global.document;
  const originalWindow = global.window;
  const listeners = new Map();
  global.document = { addEventListener: (name, handler) => listeners.set(name, handler), removeEventListener: (name) => listeners.delete(name) };
  global.window = { addEventListener() {}, removeEventListener() {} };
  try {
    for (const touch of [false, true]) {
      const table = makeTable();
      const instance = harness();
      const handle = nodes(instance.render(() => ModuleTableHeader({ table, enableColumnResizing: true }))).find((node) => node.props?.["aria-label"] === "Resize Cash Advance Type Name");
      if (touch) {
        handle.props.onTouchStart({ type: "touchstart", touches: [{ clientX: 100 }] });
        listeners.get("touchmove")({ touches: [{ clientX: 160 }], cancelable: false });
        listeners.get("touchend")({ touches: [], cancelable: false });
      } else {
        handle.props.onMouseDown({ type: "mousedown", clientX: 100 });
        listeners.get("mousemove")({ clientX: 160 });
        listeners.get("mouseup")({ clientX: 160 });
      }
      assert.equal(table.getColumn("name").getSize(), 340);
      assert.equal(table.getState().columnSizingInfo.isResizingColumn, false);
      assert.equal(listeners.size, 0);
    }
  } finally { global.document = originalDocument; global.window = originalWindow; }
});

test("fitted drag and keyboard resizing start from the displayed width and leave no gap", () => {
  const originalDocument = global.document;
  const originalWindow = global.window;
  const listeners = new Map();
  global.document = { addEventListener: (name, handler) => listeners.set(name, handler), removeEventListener: (name) => listeners.delete(name) };
  global.window = { addEventListener() {}, removeEventListener() {} };
  try {
    const table = makeTable();
    const instance = harness();
    const displayColumnSizing = fittedWidths(table, 1100);
    const before = displayColumnSizing.name;
    const handle = nodes(instance.render(() => ModuleTableHeader({ table, enableColumnResizing: true, displayColumnSizing }))).find((node) => node.props?.["aria-label"] === "Resize Cash Advance Type Name");
    assert.equal(handle.props["aria-valuenow"], before);
    handle.props.onMouseDown({ type: "mousedown", clientX: 100 });
    assert.equal(table.getState().columnSizingInfo.startSize, before);
    listeners.get("mousemove")({ clientX: 60 });
    listeners.get("mouseup")({ clientX: 60 });
    assert.equal(table.getColumn("name").getSize(), before - 40);
    const after = fittedWidths(table, 1100);
    assert.equal(Object.values(after).reduce((sum, width) => sum + width, 0), 1100);
    const keyboardHandle = nodes(instance.render(() => ModuleTableHeader({ table, enableColumnResizing: true, displayColumnSizing: after }))).find((node) => node.props?.["aria-label"] === "Resize Cash Advance Type Name");
    keyboardHandle.props.onKeyDown({ key: "ArrowRight", preventDefault() {}, stopPropagation() {} });
    assert.equal(table.getColumn("name").getSize(), after.name + 10);
    assert.equal(Object.values(fittedWidths(table, 1100)).reduce((sum, width) => sum + width, 0), 1100);
  } finally { global.document = originalDocument; global.window = originalWindow; }
});

test("rendered table and column widths follow resizing and use an opt-in header", () => {
  const table = makeTable();
  const instance = harness();
  function render(enableColumnResizing) {
    return nodes(instance.render(() => ModuleTable({ table, enableColumnResizing, useColumnSizing: true, renderRow: () => null })));
  }
  const before = render(true).find((node) => node.type === "table").props.style.width;
  table.setColumnSizing({ name: 360 });
  const resized = render(true);
  assert.equal(resized.find((node) => node.type === "table").props.style.width, before + 80);
  assert.equal(resized.find((node) => node.type === "col" && node.key === "name").props.style.width, 360);
  assert.equal(resized.find((node) => node.type === ModuleTableHeader).props.enableColumnResizing, true);
  const legacy = render(false);
  assert.equal(legacy.find((node) => node.type === "table").props.style.width, undefined);
  assert.equal(legacy.find((node) => node.type === ModuleTableHeader).props.enableColumnResizing, false);
});

test("Default restores visibility, order and resized widths together", () => {
  const originalDocument = global.document;
  global.document = { body: {} };
  try {
    const table = makeTable();
    table.setColumnSizing({ name: 480 });
    table.toggleAllColumnsVisible(true);
    table.setColumnOrder([...constants.CashAdvanceTypeDefaultColumnOrder].reverse());
    const instance = harness({ states: [true] });
    const reset = nodes(instance.render(() => ModuleTableColumnVisibilityButton({ table }))).find((node) => node.type === "button" && node.props.children === "Default");
    reset.props.onClick();
    assert.equal(table.getColumn("name").getSize(), 280);
    assert.deepEqual(table.getVisibleLeafColumns().map((column) => column.id), ["name", "liquidationTermName", "limit", "status", "actions"]);
  } finally { global.document = originalDocument; }
});

test("saved widths reject invalid values and unknown columns without losing valid widths", () => {
  assert.deepEqual(normalizeTableColumnSizing({ name: 400, missing: 900, limit: -10, status: "200", code: Infinity }, new Set(constants.CashAdvanceTypeDefaultColumnOrder)), { name: 400 });
  for (const invalid of [null, [], "bad"]) assert.deepEqual(normalizeTableColumnSizing(invalid, new Set(["name"])), {});
});

test("widths reload and persist with the existing user/company preference scope", async () => {
  const originalWindow = global.window;
  const storage = new Map();
  const timers = new Map();
  let timerId = 0;
  global.window = {
    localStorage: { getItem: (key) => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value) },
    setTimeout: (handler) => { const id = ++timerId; timers.set(id, handler); return id; },
    clearTimeout: (id) => timers.delete(id),
  };
  try {
    const serverRecord = { columnSizing: { name: 410, unknown: 600 }, columnVisibility: { description: true } };
    const instance = harness({ query: { data: serverRecord, isFetched: true } });
    const render = () => instance.render(() => useTablePreferences(preferenceOptions));
    render(); instance.flush(); await Promise.resolve();
    let preferences = render(); instance.flush();
    assert.equal(preferences.columnSizing.name, 410);
    assert.equal(preferences.columnSizing.unknown, undefined);
    assert.equal(preferences.columnVisibility.description, true);
    preferences.setColumnSizing((current) => ({ ...current, name: 470 }));
    preferences = render(); instance.flush();
    const key = `${preferenceOptions.storageKey}:user:7:company:3`;
    assert.equal(JSON.parse(storage.get(key)).columnSizing.name, 470);
    for (const handler of [...timers.values()]) handler();
    assert.equal(instance.saved.at(-1).configuration.columnSizing.name, 470);

    const local = harness();
    local.render(() => useTablePreferences(preferenceOptions)); local.flush(); await Promise.resolve();
    assert.equal(local.render(() => useTablePreferences(preferenceOptions)).columnSizing.name, 470);

    local.companyId = 4;
    local.render(() => useTablePreferences(preferenceOptions)); local.flush(); await Promise.resolve();
    const otherCompany = local.render(() => useTablePreferences(preferenceOptions));
    assert.deepEqual(otherCompany.columnSizing, {});
    assert.equal(otherCompany.columnVisibility.description, false);

    const { defaultColumnSizing, ...legacyOptions } = preferenceOptions;
    const legacy = harness({ query: { data: serverRecord, isFetched: true } });
    legacy.render(() => useTablePreferences(legacyOptions)); legacy.flush(); await Promise.resolve();
    legacy.render(() => useTablePreferences(legacyOptions)); legacy.flush();
    assert.equal(Object.hasOwn(JSON.parse(storage.get(key)), "columnSizing"), false, "Tables that do not opt in keep their existing preference contract");
  } finally { global.window = originalWindow; }
});
