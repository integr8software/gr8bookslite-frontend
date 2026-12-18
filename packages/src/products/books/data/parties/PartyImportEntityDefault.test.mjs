import assert from "node:assert/strict";
import test from "node:test";
import { getPartyImportEntityDefault } from "./PartyImportEntityDefault.ts";

test("non-individual customer and vendor imports receive a neutral entity default", () => {
  assert.equal(getPartyImportEntityDefault("Non-Individual", ["Vendor"]), "Other");
  assert.equal(getPartyImportEntityDefault("Non-Individual", ["Customer"]), "Other");
  assert.equal(getPartyImportEntityDefault("Non-Individual", ["Vendor", "Customer"]), "Other");
});

test("individual and invalid non-individual party roles are not assigned an organization type", () => {
  assert.equal(getPartyImportEntityDefault("Individual", ["Vendor"]), "");
  assert.equal(getPartyImportEntityDefault("Individual", ["Employee"]), "");
  assert.equal(getPartyImportEntityDefault("Non-Individual", []), "");
});
