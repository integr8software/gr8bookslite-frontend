import assert from "node:assert/strict";
import test from "node:test";
import { registerHooks } from "node:module";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { normalizePartyImportCell, normalizePartyImportMobile, normalizePartyImportTin } from "./PartyImportContactData.ts";

test("imported null cells become blank", () => {
  for (const value of [null, undefined, "NULL", " null ", ""]) {
    assert.equal(normalizePartyImportCell(value), "");
    assert.equal(normalizePartyImportMobile(value), "");
    assert.equal(normalizePartyImportTin(value), "");
  }
  assert.equal(normalizePartyImportCell("Null Trading"), "Null Trading");
  assert.equal(normalizePartyImportCell(0), "0");
  for (const value of [0, "0", "000", "000-000-000-000", 123456, "123-456", "12345"]) {
    assert.equal(normalizePartyImportTin(value), "");
  }
});

test("formats Philippine mobile numbers and supported TIN lengths", () => {
  for (const value of ["09171234567", 9171234567, "639171234567", "+63 (917) 123-4567"]) {
    assert.equal(normalizePartyImportMobile(value), "+63 917 123 4567");
  }
  assert.equal(normalizePartyImportTin("123456789"), "123-456-789");
  assert.equal(normalizePartyImportTin(123456789), "123-456-789");
  assert.equal(normalizePartyImportTin("123,456,789"), "123-456-789");
  assert.equal(normalizePartyImportTin("123456789.0"), "123-456-789");
  assert.equal(normalizePartyImportTin("0081544120000"), "008-154-412-000");
  assert.equal(normalizePartyImportTin("0081544120"), "008-154-412-000");
  assert.equal(normalizePartyImportTin("00815441201"), "008-154-412-001");
  assert.equal(normalizePartyImportTin("00815441212345"), "008-154-412-12345");
  assert.equal(normalizePartyImportTin(123456789123), "123-456-789-123");
  assert.equal(normalizePartyImportTin("123 456 789 12345"), "123-456-789-12345");
  assert.equal(normalizePartyImportTin("008-154-412-0000"), "008-154-412-000");
  assert.equal(normalizePartyImportTin("008-154-412-0"), "008-154-412-000");
  assert.equal(normalizePartyImportTin("008-154-412-01"), "008-154-412-001");
  assert.equal(normalizePartyImportTin("008-154-412-0001"), "008-154-412-001");
  assert.equal(normalizePartyImportTin("008-154-412-00000"), "008-154-412-00000");
});

test("preserves invalid numbers for validation instead of guessing or truncating", () => {
  for (const value of ["+1 917 123 4567", "0917abc4567", "0917123", "0917123456"]) {
    assert.equal(normalizePartyImportMobile(value), value);
  }
  for (const value of ["123456789123456", "ABC123456789", "1234567", "12345678", "008-154-412-1234", "0081544121234", "123456789.5"]) {
    assert.equal(normalizePartyImportTin(value), value);
  }
});

test("import preview and validation use corrected numbers and blank null columns", async () => {
  const sourceRoot = new URL("../../../../", import.meta.url);
  const hooks = registerHooks({
    resolve(specifier, context, nextResolve) {
      const alias = "@gr8books/frontend/";
      if (!specifier.startsWith(alias)) return nextResolve(specifier, context);
      const path = specifier.slice(alias.length);
      for (const extension of [".ts", ".tsx"]) {
        const url = new URL(path + extension, sourceRoot);
        if (existsSync(fileURLToPath(url))) return nextResolve(url.href, context);
      }
      return nextResolve(specifier, context);
    },
  });

  try {
    const { parsePartyImportText, validatePartyImportRows, createExistingPartyIdentityMap, normalizeImportedPartyCellValue, getPartyImportErrorPages, createPartyImportRecord } = await import("./PartiesData.ts");
    const { createImportHeaderSource, mapImportSourceToCsv } = await import("@gr8books/frontend/shared/data/imports/ImportHeaderMappingCore");
    const { PartyImportBasicTemplateHeaders, PartyImportTemplateHeaders } = await import("@gr8books/frontend/products/books/constants/parties/PartiesConstants");
    const { PartyImportHeaderAliases } = await import("@gr8books/frontend/products/books/constants/parties/PartyImportHeaderAliases");
    for (const headers of [PartyImportBasicTemplateHeaders, PartyImportTemplateHeaders]) {
      const mapped = createImportHeaderSource("Parties.xlsx", [["TIN Number", "Party Name"], ["123456789", "Mapped Corp"], ["0081544120000", "Branch Corp"]], headers, PartyImportHeaderAliases);
      const mappedRows = parsePartyImportText(mapImportSourceToCsv(mapped, headers));
      assert.deepEqual(mappedRows.map((row) => row.party.tin), ["123-456-789", "008-154-412-000"]);
      const validatedMappedRows = validatePartyImportRows(mappedRows, createExistingPartyIdentityMap([]), { fieldMode: "basic" });
      assert.ok(validatedMappedRows.every((row) => !row.cellErrors.tin));
      assert.equal(createPartyImportRecord(validatedMappedRows[0].party, 0).tin, "123-456-789");
    }
    const { readImportHeaderFile } = await import("@gr8books/frontend/shared/data/imports/ImportHeaderMappingData");
    const ExcelJS = await import("exceljs");
    const workbook = new ExcelJS.default.Workbook();
    const sheet = workbook.addWorksheet("Parties");
    sheet.addRow(["Party Name", "TIN No"]);
    sheet.addRow(["Numeric Corp", 123456789]);
    sheet.addRow(["Text Corp", "0081544120000"]);
    const file = new File([await workbook.xlsx.writeBuffer()], "Parties.xlsx");
    const excelSource = await readImportHeaderFile(file, PartyImportBasicTemplateHeaders, PartyImportHeaderAliases);
    const excelRows = parsePartyImportText(mapImportSourceToCsv(excelSource, PartyImportBasicTemplateHeaders));
    assert.deepEqual(excelRows.map((row) => row.party.tin), ["123-456-789", "008-154-412-000"]);

    const twoColumnRows = parsePartyImportText("Party Name\tTIN No\nAcme\t123456789");
    assert.equal(twoColumnRows.length, 1);
    assert.equal(twoColumnRows[0].party.tin, "123-456-789");

    const rows = parsePartyImportText("Party Name\tContact No\tTIN\tEmail\tTrade Name\nAcme\t09171234567\t123456789\tNULL\tNULL");
    assert.equal(rows.length, 1);
    assert.equal(rows[0].party.email, "");
    assert.equal(rows[0].party.tradeName, "");
    assert.equal(rows[0].party.contactNo, "+63 917 123 4567");
    assert.equal(rows[0].party.tin, "123-456-789");
    assert.equal(normalizeImportedPartyCellValue("partyName", "Acme "), "Acme ");
    assert.equal(normalizeImportedPartyCellValue("email", "NULL"), "");

    const edited = { ...rows[0], party: { ...rows[0].party, contactNo: "639171234567", tin: "008-154-412-0000" } };
    const [validated] = validatePartyImportRows([edited], createExistingPartyIdentityMap([]), { fieldMode: "basic" });
    assert.equal(validated.party.contactNo, "+63 917 123 4567");
    assert.equal(validated.party.tin, "008-154-412-000");
    assert.equal(validated.cellErrors.contactNo, undefined);
    assert.equal(validated.cellErrors.tin, undefined);
    const [zeroTin] = validatePartyImportRows([{ ...edited, party: { ...edited.party, tin: "000" } }], createExistingPartyIdentityMap([]), { fieldMode: "basic" });
    assert.equal(zeroTin.party.tin, "");
    assert.equal(zeroTin.cellErrors.tin, undefined);
    const [shortTin] = validatePartyImportRows([{ ...edited, party: { ...edited.party, tin: "123-456" } }], createExistingPartyIdentityMap([]), { fieldMode: "basic" });
    assert.equal(shortTin.party.tin, "");
    assert.equal(shortTin.cellErrors.tin, undefined);

    const atcOptions = [{ officialAtcCode: "WC 100", taxCode: "WC 100", taxAlias: null, atc: "WC 100", taxDescription: "Rental Fees", natureOfIncome: "Rental Fees" }];
    const atcRows = parsePartyImportText("Party Code\tParty Name\tATC Code\nP001\tAcme\tRent Fee\nP002\tUnknown\tWC999");
    const validatedAtc = validatePartyImportRows(atcRows, createExistingPartyIdentityMap([]), { fieldMode: "basic", atcOptions });
    assert.equal(validatedAtc[0].party.atcCode, "WC 100");
    assert.equal(validatedAtc[1].party.atcCode, "");
    assert.equal(validatedAtc[1].cellErrors.atcCode, undefined);
    const pendingAtc = validatePartyImportRows(atcRows, createExistingPartyIdentityMap([]), { fieldMode: "basic" });
    assert.equal(pendingAtc[0].party.atcCode, "Rent Fee");
    assert.ok(pendingAtc[0].cellErrors.atcCode?.length);

    const pageRows = Array.from({ length: 143 }, (_, index) => ({
      ...validated,
      rowErrors: index === 0 || index === 20 ? ["Invalid row"] : [],
      cellErrors: index === 19 || index === 42 || index === 142 ? { tin: ["Invalid TIN"] } : {},
      cellWarnings: index === 2 ? { tin: ["Warning only"] } : {},
    }));
    assert.deepEqual(getPartyImportErrorPages(pageRows, 20), [
      { page: 1, errorCount: 2 }, { page: 2, errorCount: 1 }, { page: 3, errorCount: 1 }, { page: 8, errorCount: 1 },
    ]);
    assert.deepEqual(getPartyImportErrorPages(pageRows.filter((row) => row.rowErrors.length || Object.keys(row.cellErrors).length), 20), [{ page: 1, errorCount: 5 }]);
  } finally {
    hooks.deregister();
  }
});
