import assert from "node:assert/strict";
import test from "node:test";
import { resolvePartyImportAtc } from "./PartyImportAtcData.ts";

const option = (officialAtcCode, natureOfIncome, taxCode = officialAtcCode, taxAlias = null) => ({
  officialAtcCode, natureOfIncome, taxCode, taxAlias, atc: officialAtcCode, taxDescription: natureOfIncome,
});
const catalog = [
  option("WC 100", "Rental Fees"),
  option("WC 100", "Rentals: real and personal properties", "W5", "Rental"),
  option("WC 101", "Rental fees paid for specific equipment and facilities"),
  option("WI 100", "Rental Fees"),
  option("WC 158", "Purchase of local goods", "W1"),
  option("WC 159", "Other income payments to suppliers of local goods and materials"),
  option("WI 158", "Purchase of local goods"),
  option("WC 010", "Professional services"),
  option("WC 011", "Professional services"),
];

test("matches existing exact codes, shortened codes, aliases and words", () => {
  for (const value of ["wc100", "WC-100", "WC 100 Rental fees", "Rental", "rent fee", "W5"]) {
    assert.equal(resolvePartyImportAtc(value, "Non-Individual", catalog), "WC 100");
  }
  assert.equal(resolvePartyImportAtc("WC10", "Non-Individual", catalog), "WC 010");
  assert.equal(resolvePartyImportAtc("local goods", "Individual", catalog), "WI 158");
  assert.equal(resolvePartyImportAtc("local goods", "Non-Individual", catalog), "WC 158");
});

test("unknown or ambiguous codes remain blank", () => {
  for (const value of ["WC999", "unknown", "professional services", "WC999 Rental Fees", "WC100 / WC158", "", "NULL"]) {
    assert.equal(resolvePartyImportAtc(value, "Non-Individual", catalog), "");
  }
});
