import assert from "node:assert/strict";
import test from "node:test";
import { suggestImportHeaderMapping } from "../../../../../shared/data/imports/ImportHeaderMappingCore.ts";
import { ProjectImportColumns, ProjectImportHeaderAliases } from "./ProjectMaintenanceImportConstants.ts";

test("Project importer suggests manual Add form fields from shortened and misspelled headers", () => {
  const labels = ProjectImportColumns.map((column) => column.label);
  const aliases = Object.fromEntries(ProjectImportColumns.map((column) => [column.label, [column.id, ...ProjectImportHeaderAliases[column.id]]]));
  const mapping = suggestImportHeaderMapping(["Proj Name", "Budgt Amt", "Site Address", "Project Details", "Is Active", "Project Code"], labels, aliases);
  assert.deepEqual(mapping, ["Project Name", "Project Budget", "Address", "Description", "Status", null]);
});
