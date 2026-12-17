import assert from "node:assert/strict";
import test from "node:test";
import {
  getResponsibilityCenterImportTypeError,
  resolveResponsibilityCenterClassification,
  resolveResponsibilityCenterType,
  responsibilityCenterTypeDisplayName,
} from "./ResponsibilityCenterImportLookup.ts";

const classifications = [
  { id: "1", code: "CC", name: "Cost Center", status: "ACTIVE" },
  { id: "2", code: "PC", name: "Profit Center", status: "ACTIVE" },
];
const types = [
  { id: "10", classificationId: "1", name: "Department", codePrefix: "DEPT", status: "ACTIVE" },
  { id: "11", classificationId: "1", name: "Project", codePrefix: "PROJ", status: "ACTIVE" },
  { id: "20", classificationId: "2", name: "Branch", codePrefix: "BR", status: "ACTIVE" },
];

test("imported Type must belong to the selected maintained Classification", () => {
  const costCenter = resolveResponsibilityCenterClassification("Cost Center", classifications);
  const profitCenter = resolveResponsibilityCenterClassification("PC", classifications);
  assert.equal(costCenter?.id, "1");
  assert.equal(resolveResponsibilityCenterType("Branch", costCenter.id, types), undefined);
  assert.match(getResponsibilityCenterImportTypeError("Branch", costCenter, classifications, types), /Branch belongs to Profit Center.*Cost Center/);
  assert.equal(resolveResponsibilityCenterType("Branch", profitCenter.id, types)?.id, "20");
  assert.equal(resolveResponsibilityCenterType("Section", costCenter.id, types)?.id, "11");
  assert.equal(responsibilityCenterTypeDisplayName(types[1]), "Section");
});

test("unique exact, shortened, and close wording resolves to maintained selections", () => {
  const costCenter = classifications[0];
  assert.equal(resolveResponsibilityCenterClassification("Cost Center", classifications)?.id, "1");
  assert.equal(resolveResponsibilityCenterClassification("Cost Ctr", classifications)?.id, "1");
  assert.equal(resolveResponsibilityCenterClassification("Cost Cnter", classifications)?.id, "1");
  assert.equal(resolveResponsibilityCenterClassification("Prof", classifications)?.id, "2");
  assert.equal(resolveResponsibilityCenterType("Dept", costCenter.id, types)?.id, "10");
  assert.equal(resolveResponsibilityCenterType("Departmnt", costCenter.id, types)?.id, "10");
  assert.equal(resolveResponsibilityCenterType("Brnch", "2", types)?.id, "20");
});

test("ambiguous shorthand and Types outside the selected Classification are not auto-selected", () => {
  const overlapping = [...classifications, { id: "3", code: "CX", name: "Costing Center", status: "ACTIVE" }];
  assert.equal(resolveResponsibilityCenterClassification("Cost", overlapping), undefined);
  assert.equal(resolveResponsibilityCenterType("Brnch", "1", types), undefined);
  assert.match(getResponsibilityCenterImportTypeError("Brnch", classifications[0], classifications, types), /Brnch belongs to Profit Center/);
});
