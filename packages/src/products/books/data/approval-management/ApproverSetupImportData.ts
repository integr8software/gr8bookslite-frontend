import { addImportTemplateSelections } from "@gr8books/frontend/shared/data/imports/ImportTemplateSelections";
import { ApproverSetupImportColumns, ApproverSetupImportFields, type ApproverSetupImportField } from "@gr8books/frontend/products/books/constants/approval-management/ApproverSetupImportConstants";
import { parseResponsibilityCenterImportCells } from "@gr8books/frontend/products/books/data/financial-setup/responsibility-centers/ResponsibilityCenterImportData";
import type { ApproverSetupModuleOption, ApproverSetupUser } from "@gr8books/frontend/products/books/types/system-administration/user-management/approver-setup/ApproverSetupTypes";
import { downloadBlob } from "@gr8books/frontend/shared/services/export/ModuleTableExportDownload";

export type ApproverSetupImportValues = Record<ApproverSetupImportField, string>;
export type ApproverSetupImportMapping = Record<ApproverSetupImportField, number>;
export type ApproverSetupImportRow = { id: string; rowNumber: number; values: ApproverSetupImportValues };

export const normalizeApproverImportText = (value: string) => value.normalize("NFKC").trim().toLowerCase().replace(/[^a-z0-9]/g, "");

export function blankApproverSetupImportValues(): ApproverSetupImportValues {
  return { approvers: "", condition: "", type: "", status: "Active", levelName: "", level: "", moduleScope: "", validUntil: "" };
}

export function emptyApproverSetupImportMapping(): ApproverSetupImportMapping {
  return Object.fromEntries(ApproverSetupImportFields.map((field) => [field, -1])) as ApproverSetupImportMapping;
}

export function suggestApproverSetupImportMapping(headers: string[]): ApproverSetupImportMapping {
  const mapping = emptyApproverSetupImportMapping();
  const used = new Set<number>();
  for (const column of ApproverSetupImportColumns) {
    const names = [column.label, column.id, ...column.aliases].map(normalizeApproverImportText);
    const index = headers.findIndex((header, position) => !used.has(position) && names.includes(normalizeApproverImportText(header)));
    if (index >= 0) { mapping[column.id] = index; used.add(index); }
  }
  return mapping;
}

export function parseApproverSetupImportRows(source: string[][], mapping: ApproverSetupImportMapping, hasHeader: boolean): ApproverSetupImportRow[] {
  return source.slice(hasHeader ? 1 : 0).map((cells, index) => {
    const values = blankApproverSetupImportValues();
    ApproverSetupImportFields.forEach((field) => {
      if (mapping[field] >= 0) values[field] = (cells[mapping[field]] ?? "").trim();
    });
    values.status ||= "Active";
    return { id: `approver-import-${index}-${crypto.randomUUID()}`, rowNumber: index + (hasHeader ? 2 : 1), values };
  }).filter((row) => ApproverSetupImportFields.some((field) => field !== "status" && row.values[field]));
}

export async function readApproverSetupImportFile(file: File): Promise<string[][]> {
  if (/\.xlsx$/i.test(file.name)) {
    const ExcelJS = await import("exceljs");
    const workbook = new ExcelJS.default.Workbook();
    await workbook.xlsx.load(await file.arrayBuffer());
    const sheet = workbook.worksheets[0];
    if (!sheet) throw new Error("The workbook has no worksheet.");
    const rows: string[][] = [];
    sheet.eachRow({ includeEmpty: false }, (row) => {
      const cells: string[] = [];
      row.eachCell({ includeEmpty: true }, (cell, column) => { cells[column - 1] = cell.text.trim(); });
      rows.push(cells);
    });
    return rows;
  }
  if (/\.(csv|tsv|txt)$/i.test(file.name)) return parseResponsibilityCenterImportCells(await file.text());
  throw new Error("Upload an .xlsx, .csv, .tsv, or .txt file.");
}

export async function downloadApproverSetupImportTemplate(users: ApproverSetupUser[], modules: ApproverSetupModuleOption[]) {
  try {
    const ExcelJS = await import("exceljs");
    const workbook = new ExcelJS.default.Workbook();
    const sheet = workbook.addWorksheet("Approver Setups");
    sheet.addRow(ApproverSetupImportColumns.map((column) => column.label));
    sheet.getRow(1).font = { bold: true };
    sheet.views = [{ state: "frozen", ySplit: 1 }];
    sheet.columns = ApproverSetupImportFields.map(() => ({ width: 25 }));
    const options = workbook.addWorksheet("Options");
    options.addRow(["User Name", "User Email", "Module Code", "Module Name", "Condition", "Type", "Status"]);
    options.getRow(1).font = { bold: true };
    for (let i = 0; i < Math.max(users.length, modules.length, 3); i += 1) {
      options.addRow([users[i]?.name ?? "", users[i]?.email ?? "", modules[i]?.code ?? "", modules[i]?.name ?? "", ["Any one approver", "Any two approvers", "All approvers"][i] ?? "", ["Level-based", "No condition", "Temporary"][i] ?? "", ["Active", "Scheduled", "Expired"][i] ?? ""]);
    }
    addImportTemplateSelections(workbook, sheet, ApproverSetupImportColumns.map((column) => column.label), {
      "Approvers": users.map((user) => user.email || user.name),
      "Approver Condition": ["Any one approver", "Any two approvers", "All approvers"],
      "Type": ["Level-based", "No condition", "Temporary"], "Status": ["Active", "Scheduled", "Expired"],
      "Module Scope": modules.map((module) => module.code),
    });
    const buffer = await workbook.xlsx.writeBuffer();
    downloadBlob(new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), "approver-setups-import-template.xlsx");
  } catch {
    downloadBlob(new Blob([ApproverSetupImportColumns.map((column) => column.label).join(",") + "\n"], { type: "text/csv;charset=utf-8" }), "approver-setups-import-template.csv");
  }
}
