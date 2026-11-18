/* eslint-disable @typescript-eslint/no-require-imports -- Standalone CommonJS regression runner. */
const assert = require("node:assert/strict");
const test = require("node:test");
const fs = require("node:fs");
const path = require("node:path");
const { createRequire } = require("node:module");
const ts = require("typescript");

const sourceRoot = path.resolve(__dirname, "../packages/src");
const modules = new Map();
function loadSource(filename) {
  if (modules.has(filename)) return modules.get(filename).exports;
  const sourceModule = { exports: {} };
  modules.set(filename, sourceModule);
  const code = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    fileName: filename,
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const localRequire = createRequire(filename);
  new Function("require", "module", "exports", code)((id) => {
    if (!id.startsWith("@gr8books/frontend/")) return localRequire(id);
    return loadSource(path.join(sourceRoot, `${id.slice("@gr8books/frontend/".length)}.ts`));
  }, sourceModule, sourceModule.exports);
  return sourceModule.exports;
}
const { getPortalStyle } = loadSource(path.join(sourceRoot, "shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdownHelpers.ts"));

function portal(rect, layers, viewport = { innerWidth: 1440, innerHeight: 900 }) {
  const originalWindow = global.window;
  global.window = { ...viewport, getComputedStyle: (element) => ({ zIndex: element.layer }) };
  let parentElement = null;
  for (const layer of [...layers].reverse()) parentElement = { layer: String(layer), parentElement };
  const root = { layer: "auto", parentElement, getBoundingClientRect: () => rect };
  try { return getPortalStyle(root, 320); }
  finally { if (originalWindow === undefined) delete global.window; else global.window = originalWindow; }
}
const control = { left: 800, top: 540, bottom: 584, width: 300 };

test("a quick-add account menu renders above its modal and stays anchored when opening upward", () => {
  const style = portal(control, ["auto", 150, "auto"]);
  assert.ok(style.zIndex > 150, "The portal must be above the quick-add backdrop and panel");
  assert.equal(style.left, control.left);
  assert.equal(style.bottom, 900 - control.top + 4);
  assert.equal(style.top, undefined);
  assert.equal(style.width, 320);
});

test("menus follow their owning overlay instead of raising background dropdowns above new modals", () => {
  assert.equal(portal(control, ["auto"]).zIndex, 130);
  assert.equal(portal(control, [70]).zIndex, 130);
  assert.equal(portal(control, ["auto", 140]).zIndex, 141);
  assert.equal(portal(control, [150, 200]).zIndex, 201);
  assert.ok(portal(control, [70]).zIndex < 150);
});

test("downward menus keep their layer and narrow-screen menus remain inside the viewport", () => {
  const below = portal({ ...control, top: 100, bottom: 144 }, [150]);
  assert.equal(below.top, 148);
  assert.equal(below.bottom, undefined);
  assert.equal(below.zIndex, 151);
  const narrow = portal({ left: 280, top: 120, bottom: 164, width: 180 }, [150], { innerWidth: 360, innerHeight: 700 });
  assert.ok(narrow.left >= 8);
  assert.ok(narrow.left + narrow.width <= 352);
  assert.equal(narrow.zIndex, 151);
});

test("portal positioning remains safe before the control mounts or during server rendering", () => {
  assert.equal(getPortalStyle(null), undefined);
  assert.equal(getPortalStyle({}), undefined);
});
