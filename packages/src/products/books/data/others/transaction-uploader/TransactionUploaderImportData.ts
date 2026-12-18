import {
  validateTransactionUploadRow,
  validateDisbursementVoucherUploadPayload,
  validateSelectedModulePayload,
  type TransactionUploadRow,
} from "@gr8books/frontend/products/books/validations/others/transaction-uploader/TransactionUploaderValidation";
import { disbursementVoucherTemplateHeaders } from "@gr8books/frontend/products/books/constants/others/transaction-uploader/TransactionUploadProfiles";
import type { TransactionUploadCode } from "@gr8books/frontend/products/books/constants/others/transaction-uploader/TransactionUploaderConstants";

const maximumRows = 500;

// The DV and CV sheets include only sections 1, 2, and 4 of their voucher forms.
// Each physical data row represents one draft voucher; Line N columns are its disbursement details.
export { disbursementVoucherTemplateHeaders };

const voucherFieldByHeader: Record<string, string> = {
  dvno: "transactionNo", dvdate: "documentDate", cvno: "transactionNo", cvdate: "documentDate", partycode: "partyCode", partyname: "partyName",
  paymentmethod: "paymentMethod", currency: "currency", exchangerate: "exchangeRate",
  remarks: "remarks", projectname: "projectName", voucherreferenceno: "voucherReferenceNo",
  invoicereferenceno: "invoiceReferenceNo", paymentduedate: "paymentDueDate", bankaccountcode: "paymentDetails.bankAccountCode",
  bankaccountno: "paymentDetails.bankAccountNo", checkno: "paymentDetails.checkNo",
  checkdate: "paymentDetails.checkDate",
};

function assignVoucherField(payload: Record<string, unknown>, header: string, value: unknown) {
  const normalized = header.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (normalized === "payee") return;
  const line = /^line([1-9]\d*)(partyname|disbursementtype|amount|particulars)$/.exec(normalized);
  if (line) {
    const index = Number(line[1]) - 1;
    const details = (payload.details ??= []) as Record<string, unknown>[];
    while (details.length <= index) details.push({});
    if (line[2] === "amount") {
      details[index].debit = value;
    } else details[index][line[2] === "disbursementtype" ? "disbursementTypeSnapshot" : line[2] === "partyname" ? "partyName" : line[2]] = value;
    return;
  }
  const field = voucherFieldByHeader[normalized] ?? header;
  if (field.startsWith("paymentDetails.")) {
    const details = (payload.paymentDetails ??= {}) as Record<string, unknown>;
    details[field.slice("paymentDetails.".length)] = value;
  } else payload[field] = value;
}

export function parseTransactionUploadJson(source: string, selectedModule?: TransactionUploadCode): TransactionUploadRow[] {
  const parsed: unknown = JSON.parse(source);
  const records = Array.isArray(parsed)
    ? parsed
    : typeof parsed === "object" && parsed !== null && "records" in parsed
      ? (parsed as { records: unknown }).records
      : null;
  if (!Array.isArray(records)) throw new Error("JSON must contain an array of records, or an object with a records array.");
  if (!records.length || records.length > maximumRows) throw new Error(`Upload between 1 and ${maximumRows} transactions at a time.`);
  return records.map((record, index) => {
    const item: Record<string, unknown> = record && typeof record === "object" && "payload" in record ? record as Record<string, unknown> : { payload: record };
    const moduleCode = item.moduleCode ?? selectedModule ?? "";
    const checked = validateTransactionUploadRow({ moduleCode, payload: item.payload }, index + 1);
    const error = checked.error || (selectedModule && checked.moduleCode !== selectedModule
      ? `This upload is for ${selectedModule}; row ${index + 1} is ${checked.moduleCode}.`
      : selectedModule && checked.payload ? validateSelectedModulePayload(selectedModule, checked.payload) : "");
    return { ...checked, error };
  });
}

export function parseCsvRows(source: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let index = 0; index < source.length; index += 1) {
    const char = source[index];
    if (char === '"') {
      if (quoted && source[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else quoted = !quoted;
    } else if (char === "," && !quoted) {
      row.push(cell);
      cell = "";
    } else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && source[index + 1] === "\n") index += 1;
      row.push(cell);
      if (row.some((value) => value.trim())) rows.push(row);
      row = [];
      cell = "";
    } else cell += char;
  }
  if (quoted) throw new Error("CSV contains an unclosed quoted value.");
  row.push(cell);
  if (row.some((value) => value.trim())) rows.push(row);
  return rows;
}

export function parseTransactionUploadCsv(source: string, selectedModule?: TransactionUploadCode): TransactionUploadRow[] {
  return parseTransactionUploadTable(parseCsvRows(source), selectedModule);
}

export function parseTransactionUploadTable(rows: string[][], selectedModule?: TransactionUploadCode): TransactionUploadRow[] {
  const rawHeaders = (rows[0] ?? []).map((header) => header.trim());
  const headers = rawHeaders.map((header) => header.toLowerCase().replace(/[^a-z0-9]/g, ""));
  const moduleIndex = headers.findIndex((header) => header === "module" || header === "modulecode");
  const payloadIndex = headers.findIndex((header) => header === "payload" || header === "payloadjson");
  if ((moduleIndex < 0 && !selectedModule) || (payloadIndex < 0 && rawHeaders.filter(Boolean).length < (selectedModule ? 1 : 2)))
    throw new Error("Select a module, then provide its transaction field columns or a Payload JSON column.");
  const data = rows.slice(1).filter((row) => row.some((value) => value.trim()));
  if (!data.length || data.length > maximumRows) throw new Error(`Upload between 1 and ${maximumRows} transactions at a time.`);
  return data.map((row, index) => {
    try {
      const rowModule = moduleIndex >= 0 ? (row[moduleIndex] ?? "").trim().toUpperCase() : selectedModule ?? "";
      const isVoucherSheet = (rowModule === "DV" || rowModule === "CV") &&
        rawHeaders.some((header) => /^line\s+[1-9]\d*\s+disbursement\s+type$/i.test(header));
      const payload =
        payloadIndex >= 0
          ? JSON.parse(row[payloadIndex] ?? "")
          : rawHeaders.reduce<Record<string, unknown>>((result, header, column) => {
                if (!header || column === moduleIndex || !row[column]?.trim()) return result;
                const text = row[column].trim();
                let value: unknown = text;
                const numericField = /(?:amount|total|rate|quantity|price|percent|debit|credit|count)$/i.test(header);
                if (
                  text.startsWith("{") ||
                  text.startsWith("[") ||
                  text === "true" ||
                  text === "false" ||
                  text === "null" ||
                  (numericField && /^-?\d+(?:\.\d+)?$/.test(text))
                ) {
                  try {
                    value = JSON.parse(text);
                  } catch {
                    /* The target API will validate the original text. */
                  }
                }
                if (isVoucherSheet) assignVoucherField(result, header, value);
                else result[header] = value;
                return result;
              }, {});
      if (isVoucherSheet && Array.isArray(payload.details)) {
        const partyName = String(payload.partyName ?? "");
        payload.details.forEach((detail: Record<string, unknown>, lineIndex: number) => {
          detail.lineNumber = lineIndex + 1;
          if (lineIndex === 0 || !detail.partyName) detail.partyName = partyName;
        });
        if (rowModule === "DV") {
          payload.paymentDetails = { ...(payload.paymentDetails as Record<string, unknown> | undefined), payee: partyName };
        }
        payload.amount = payload.details.reduce((total: number, detail: Record<string, unknown>) => total + Number(detail.debit ?? 0), 0);
        payload.status = "DRAFT";
      }
      const checked = validateTransactionUploadRow({ moduleCode: rowModule, payload }, index + 2);
      const error = checked.error || (selectedModule && rowModule !== selectedModule
        ? `This upload is for ${selectedModule}; row ${index + 2} is ${rowModule}.`
        : isVoucherSheet ? validateDisbursementVoucherUploadPayload(payload as Record<string, unknown>, rowModule)
          : selectedModule && checked.payload ? validateSelectedModulePayload(selectedModule, checked.payload) : "");
      return { ...checked, voucherSheet: isVoucherSheet, error };
    } catch {
      return {
        rowNumber: index + 2,
        moduleCode: moduleIndex >= 0 ? (row[moduleIndex] ?? "").trim().toUpperCase() : selectedModule ?? "",
        payload: null,
        error: "Payload JSON is invalid.",
      };
    }
  });
}

export async function readTransactionUploadFile(file: File, selectedModule?: TransactionUploadCode): Promise<TransactionUploadRow[]> {
  const extension = file.name.split(".").pop()?.toLowerCase();
  if (extension === "json") return parseTransactionUploadJson(await file.text(), selectedModule);
  if (extension === "csv") return parseTransactionUploadCsv(await file.text(), selectedModule);
  if (extension === "xlsx") {
    const ExcelJS = await import("exceljs");
    const workbook = new ExcelJS.default.Workbook();
    await workbook.xlsx.load(await file.arrayBuffer());
    const worksheet = workbook.worksheets[0];
    if (!worksheet) throw new Error("The workbook has no worksheet.");
    const rows: string[][] = [];
    worksheet.eachRow({ includeEmpty: false }, (row) => {
      rows.push(Array.from({ length: row.cellCount }, (_, index) => row.getCell(index + 1).text));
    });
    return parseTransactionUploadTable(rows, selectedModule);
  }
  throw new Error("Choose a JSON, CSV, or XLSX file.");
}

export async function readTransactionUploadTableFile(file: File): Promise<string[][]> {
  const extension = file.name.split(".").pop()?.toLowerCase();
  if (extension === "csv") return parseCsvRows(await file.text());
  if (extension === "tsv" || extension === "txt") return (await file.text()).split(/\r?\n/).filter((row) => row.trim()).map((row) => row.split("\t"));
  if (extension === "xlsx") {
    const ExcelJS = await import("exceljs");
    const workbook = new ExcelJS.default.Workbook();
    await workbook.xlsx.load(await file.arrayBuffer());
    const worksheet = workbook.worksheets[0];
    if (!worksheet) throw new Error("The workbook has no worksheet.");
    const rows: string[][] = [];
    worksheet.eachRow({ includeEmpty: false }, (row) => {
      rows.push(Array.from({ length: row.cellCount }, (_, index) => row.getCell(index + 1).text));
    });
    return rows;
  }
  throw new Error("Choose an XLSX, CSV, or TSV file.");
}
