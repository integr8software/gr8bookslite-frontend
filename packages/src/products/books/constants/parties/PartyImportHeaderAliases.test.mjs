import assert from "node:assert/strict";
import test from "node:test";
import { suggestImportHeaderMapping } from "../../../../shared/data/imports/ImportHeaderMappingCore.ts";
import { PartyImportHeaderAliases } from "./PartyImportHeaderAliases.ts";

test("party headers match exact, shortened, and contact names", () => {
  const fields = ["Party Code", "Classification", "Party Entity Type", "Party Types", "Party Name", "Contact Person", "Email", "Mobile Number"];
  const headers = ["Party Code", "Class", "Entity Type", "Type", "Customer Name", "Contact Name", "Email Address", "Contact No"];
  assert.deepEqual(suggestImportHeaderMapping(headers, fields, PartyImportHeaderAliases), fields);
});

test("exact party type header wins over a generic type alias", () => {
  const fields = ["Party Entity Type", "Party Types"];
  assert.deepEqual(
    suggestImportHeaderMapping(["Party Entity Type", "Type"], fields, PartyImportHeaderAliases),
    fields,
  );
});
