import assert from "node:assert/strict";
import test from "node:test";
import { suggestImportHeaderMapping } from "../../../../../shared/data/imports/ImportHeaderMappingCore.ts";
import { CollectionTypeImportHeaderAliases, getCollectionTypeImportHeaderField } from "./CollectionTypeImportHeaderAliases.ts";

test("collection import suggests account and status headers with typos and word order changes", () => {
  const fields = ["Collection Type Name", "Account Code", "Account Title", "Description", "Type", "Status"];
  assert.deepEqual(
    suggestImportHeaderMapping(["Receipt Type Name", "Accnt Code", "Name of Account", "Descripton", "Category", "Statuz"], fields, CollectionTypeImportHeaderAliases),
    fields,
  );
});

test("collection preview recognizes mapped canonical headers", () => {
  assert.equal(getCollectionTypeImportHeaderField("Collection Type Name"), "collectionTypeName");
  assert.equal(getCollectionTypeImportHeaderField("Account Name"), "accountTitle");
  assert.equal(getCollectionTypeImportHeaderField("Status"), "status");
});
