import { ExcelWorkbookUnsupportedFileMessage } from "@gr8books/frontend/shared/constants/module/ModuleImportConstants";
import { isExcelWorkbookFileName } from "@gr8books/frontend/shared/utils/file.util";
import { AppMaxFileUploadSizeBytes, AppMaxFileUploadSizeLabel } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { BankImportTemplateHeaders, MaxSeriesDigits } from "@gr8books/frontend/products/books/constants/financial-setup/bank-accounts/BankAccountsConstants";
import { WorkbookBlankCellValues } from "@gr8books/frontend/products/books/constants/accounting-setup/AccountingSetupConstants";
import type { PartyAddressParts, WorkbookSheet, WorkbookSheetMapping } from "@gr8books/frontend/products/books/types/accounting-setup/AccountingSetupTypes";

const SampleRowCount = 5;
const DistinctValueLimit = 25;
const YesValues = ["yes", "y", "true", "1"];

const cleanCell = (text: string) => {
  // Non-breaking spaces and tabs or line breaks inside a cell would split pasted rows.
  const value = text.replace(/[ \t\r\n]+/g, " ").trim();
  return WorkbookBlankCellValues.includes(value.toLowerCase()) ? "" : value;
};

/** Reads every worksheet as text. A sheet's headers are its first filled row. */
export async function readSetupWorkbook(file: File): Promise<WorkbookSheet[]> {
  if (file.size > AppMaxFileUploadSizeBytes) throw new Error(`Upload a file smaller than ${AppMaxFileUploadSizeLabel}.`);
  if (!isExcelWorkbookFileName(file.name)) throw new Error(ExcelWorkbookUnsupportedFileMessage);

  const ExcelJS = await import("exceljs");
  const workbook = new ExcelJS.default.Workbook();
  await workbook.xlsx.load(await file.arrayBuffer());

  const sheets = workbook.worksheets.flatMap((worksheet) => {
    const lines: Array<{ rowNumber: number; cells: string[] }> = [];
    worksheet.eachRow((row, rowNumber) => {
      const cells: string[] = [];
      row.eachCell({ includeEmpty: true }, (cell, columnNumber) => {
        cells[columnNumber - 1] = cleanCell(cell.text ?? "");
      });
      if (cells.some(Boolean)) lines.push({ rowNumber, cells: Array.from(cells, (cell) => cell ?? "") });
    });
    const [headerLine, ...dataLines] = lines;
    if (!headerLine) return [];
    // Duplicate or blank headers get their column number so each header names one column.
    const headers = headerLine.cells.map((header, index, all) => (!header || all.indexOf(header) !== index ? `${header || "Column"} ${index + 1}` : header));
    return [
      {
        name: worksheet.name,
        headers,
        rowNumbers: dataLines.map((line) => line.rowNumber),
        rows: dataLines.map((line) => headers.map((_, index) => line.cells[index] ?? "")),
      },
    ];
  });

  if (sheets.length === 0) throw new Error("The workbook has no filled worksheets.");
  return sheets;
}

/** What the AI sees of each sheet: headers, a few rows, and each column's values when it has few. */
export function toWorkbookSamples(sheets: WorkbookSheet[]) {
  return sheets.map((sheet) => ({
    name: sheet.name,
    headers: sheet.headers,
    sampleRows: sheet.rows.slice(0, SampleRowCount),
    distinctValues: Object.fromEntries(
      sheet.headers.flatMap((header, index) => {
        const values = [...new Set(sheet.rows.map((row) => row[index]).filter(Boolean))];
        return values.length <= DistinctValueLimit ? [[header, values]] : [];
      }),
    ),
  }));
}

export function toWorkbookRows(sheet: WorkbookSheet) {
  return sheet.rows.map((row, index) => ({
    rowNumber: sheet.rowNumbers[index],
    cells: Object.fromEntries(sheet.headers.map((header, column) => [header, row[column]])),
  }));
}

function createReader(sheet: WorkbookSheet, mapping: WorkbookSheetMapping) {
  return (row: string[], field: string) => {
    const header = mapping.columns[field];
    const raw = header ? (row[sheet.headers.indexOf(header)] ?? "") : "";
    return mapping.values[field]?.[raw] ?? raw;
  };
}

const isYes = (value: string) => YesValues.includes(value.trim().toLowerCase());

/** Bank rows under the Bank Accounts import template headers, for its import preview. */
export function toBankImportRows(sheet: WorkbookSheet, mapping: WorkbookSheetMapping, baseCurrencyCode: string): string[][] {
  const read = createReader(sheet, mapping);
  const typeLabels: Record<string, string> = { CHECKING: "Checking", SAVINGS: "Savings", CURRENT: "Current", TIME_DEPOSIT: "Time Deposit", CREDIT_CARD: "Credit Card" };
  const rows = sheet.rows
    .filter((row) => read(row, "bankName"))
    .map((row) => {
      const series = toCheckSeries(read(row, "seriesStart"), read(row, "seriesEnd"), read(row, "seriesDigits"));
      const values: Record<(typeof BankImportTemplateHeaders)[number], string> = {
        "Bank Name": read(row, "bankName"),
        Branch: read(row, "branch"),
        "Account Number": read(row, "accountNumber"),
        "Account Type": typeLabels[read(row, "accountType")] ?? read(row, "accountType"),
        Currency: read(row, "currencyCode") || baseCurrencyCode,
        "Exchange Rate": "",
        "Series Start": series.start,
        "Series End": series.end,
        "Series Digits": series.digits,
        "Account Code": read(row, "accountCode"),
        Status: read(row, "status").toUpperCase() === "INACTIVE" ? "Inactive" : "Active",
      };
      return BankImportTemplateHeaders.map((header) => values[header]);
    });
  return [[...BankImportTemplateHeaders], ...rows];
}

/**
 * A check series from an old export (QA 2026-12-17). Its "SeriesDigits" is often the booklet size (100 for 2000000401-2000000500), which
 * the digit rule rejects (decision 2026-12-16); such a count becomes the Series Start length. An all-zero series means none.
 */
export function toCheckSeries(start: string, end: string, digits: string) {
  if (!/[1-9]/.test(start) && !/[1-9]/.test(end)) return { start: "", end: "", digits: "" };
  const count = Number(digits);
  const fits = Number.isInteger(count) && count >= start.length && count <= MaxSeriesDigits;
  return { start, end, digits: fits ? digits : start ? String(start.length) : "" };
}

/** TINs that only fill the cell in old systems ("1", "000-000-000"); real but mistyped TINs are not matched. */
export const isPlaceholderTin = (value: string) => {
  const digits = value.replace(/\D/g, "");
  return value.trim() !== "" && (digits.length <= 3 || /^0+$/.test(digits));
};

/** A real-looking TIN the TIN rule rejects (QA 2026-12-17: "010-437-929-0000" has 13 digits); only cleared when the user asks. */
export const isMalformedTin = (value: string) => {
  const digits = value.replace(/\D/g, "").length;
  return value.trim() !== "" && !isPlaceholderTin(value) && ![9, 12, 14].includes(digits);
};

/** Party rows with each TIN that matches the test cleared; the user chooses this in the Parties step. */
export function clearPartyTins(rows: string[][], test: (tin: string) => boolean): string[][] {
  const at = rows[0]?.indexOf("TIN No") ?? -1;
  return rows.map((row, index) => (index === 0 || at < 0 || !test(row[at] ?? "") ? row : row.map((cell, column) => (column === at ? "" : cell))));
}

/** Party rows with each placeholder TIN cleared; the user chooses this in the Parties step. */
export const clearPlaceholderTins = (rows: string[][]) => clearPartyTins(rows, isPlaceholderTin);

/** Party rows with one-line addresses split into barangay, city or municipality and province, in the order the addresses were sent. */
export function withSplitPartyAddresses(rows: string[][], split: ReadonlyMap<string, PartyAddressParts>): string[][] {
  const [header, ...data] = rows;
  const at = (name: string) => header.indexOf(name);
  return [
    header,
    ...data.map((row) => {
      const parts = split.get(row[at("Billing Address Line 1")] ?? "");
      if (!parts) return row;
      const next = [...row];
      next[at("Billing Address Line 1")] = parts.addressLine1;
      next[at("Billing Barangay")] = parts.barangay;
      next[at("Billing City/Municipality")] = parts.cityMunicipality;
      next[at("Billing Province")] = parts.province;
      return next;
    }),
  ];
}

/** Party rows under the Parties import template headers, for its import preview. */
export function toPartyImportRows(sheet: WorkbookSheet, mapping: WorkbookSheetMapping): string[][] {
  const read = createReader(sheet, mapping);
  const headers = ["Party Code", "Classification", "Party Entity Type", "Party Types", "Party Name", "Trade Name", "First Name", "Middle Name", "Last Name", "TIN No", "Contact Person", "Email", "Mobile Number", "Landline", "Billing Address Line 1", "Billing Barangay", "Billing City/Municipality", "Billing Province", "Status"] as const;
  const rows = sheet.rows
    .filter((row) => read(row, "partyName") || read(row, "lastName"))
    .map((row) => {
      const types = [
        isYes(read(row, "isVendor")) && "Vendor",
        isYes(read(row, "isCustomer")) && "Customer",
        isYes(read(row, "isEmployee")) && "Employee",
        isYes(read(row, "isMember")) && "Member",
      ].filter(Boolean);
      const values: Record<(typeof headers)[number], string> = {
        "Party Code": read(row, "partyCodeNo"),
        Classification: read(row, "classification") === "INDIVIDUAL" ? "Individual" : read(row, "classification") === "NON_INDIVIDUAL" ? "Non-Individual" : read(row, "classification"),
        "Party Entity Type": read(row, "partyEntityType"),
        "Party Types": types.join(", "),
        "Party Name": read(row, "partyName"),
        "Trade Name": read(row, "tradeName"),
        "First Name": read(row, "firstName"),
        "Middle Name": read(row, "middleName"),
        "Last Name": read(row, "lastName"),
        "TIN No": read(row, "tin"),
        "Contact Person": read(row, "contactPerson"),
        Email: read(row, "email"),
        "Mobile Number": read(row, "contactNo"),
        Landline: read(row, "landline"),
        // A one-line address is split later (withSplitPartyAddresses); a line of only commas and spaces is no address.
        "Billing Address Line 1": read(row, "address").replace(/^[\s,]+$/, ""),
        "Billing Barangay": "",
        "Billing City/Municipality": "",
        "Billing Province": "",
        Status: read(row, "status").toUpperCase() === "INACTIVE" ? "Inactive" : "Active",
      };
      return headers.map((header) => values[header]);
    });
  // These are Parties import template headers, so its preview matches columns by name.
  return [[...headers], ...rows];
}
