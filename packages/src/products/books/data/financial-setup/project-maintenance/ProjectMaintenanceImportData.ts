import { addImportTemplateSelections } from "@gr8books/frontend/shared/data/imports/ImportTemplateSelections";
import { downloadBlob } from "@gr8books/frontend/shared/services/export/ModuleTableExportDownload";
import {
  ProjectImportColumns,
  ProjectImportHeaderAliases,
} from "@gr8books/frontend/products/books/constants/financial-setup/project-maintenance/ProjectMaintenanceImportConstants";
import type {
  ProjectImportColumnId,
  ProjectImportSource,
  ProjectMaintenanceFormValues,
} from "@gr8books/frontend/products/books/types/financial-setup/project-maintenance/ProjectMaintenanceTypes";
import { AppMaxFileUploadSizeBytes, AppMaxFileUploadSizeLabel } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { parseClipboardRows } from "@gr8books/frontend/shared/utils/clipboard.util";
import { suggestImportHeaderMapping } from "@gr8books/frontend/shared/data/imports/ImportHeaderMappingCore";
import { normalizeProjectImportBudget, normalizeProjectImportStatus } from "@gr8books/frontend/products/books/data/financial-setup/project-maintenance/ProjectMaintenanceImportNormalization";

export function suggestProjectImportColumns(headers: string[]): (ProjectImportColumnId | null)[] {
  const labels = ProjectImportColumns.map((column) => column.label);
  const aliases = Object.fromEntries(ProjectImportColumns.map((column) => [column.label, [column.id, ...ProjectImportHeaderAliases[column.id]]]));
  return suggestImportHeaderMapping(headers, labels, aliases).map((label) =>
    ProjectImportColumns.find((column) => column.label === label)?.id ?? null);
}

export function createProjectImportSource(rows: string[][]): ProjectImportSource {
  const nonempty = rows.filter((row) => row.some((cell) => cell.trim()));
  if (!nonempty.length) return { originalRows: [], headers: [], rows: [], mapping: [], hasHeader: true };
  const width = Math.max(...nonempty.map((row) => row.length));
  const headers = Array.from({ length: width }, (_, index) => nonempty[0][index]?.trim() || `Column ${index + 1}`);
  const mapping = suggestProjectImportColumns(headers);
  return { originalRows: nonempty, headers, rows: nonempty.slice(1), mapping, hasHeader: true };
}

export function setProjectImportSourceHeader(source: ProjectImportSource, hasHeader: boolean): ProjectImportSource {
  if (source.hasHeader === hasHeader) return source;
  if (hasHeader) return createProjectImportSource(source.originalRows);
  const width = Math.max(...source.originalRows.map((row) => row.length));
  return {
    originalRows: source.originalRows,
    headers: Array.from({ length: width }, (_, index) => `Column ${index + 1}`),
    rows: source.originalRows,
    mapping: Array.from({ length: width }, () => null),
    hasHeader: false,
  };
}

export function mapProjectImportSource(source: ProjectImportSource): ProjectMaintenanceFormValues[] {
  if (!source.mapping.includes("projectName")) throw new Error("Map a source column to Project Name before adding rows.");
  return source.rows.filter((row) => row.some((cell) => cell.trim())).map((row) => {
    const values: Record<string, string> = {
      projectCode: "",
      projectName: "",
      projectBudget: "",
      address: "",
      description: "",
      status: "Active",
    };
    source.mapping.forEach((field, index) => {
      if (field) values[field] = (row[index] ?? "").trim();
    });
    values.status = normalizeProjectImportStatus(values.status);
    values.projectBudget = normalizeProjectImportBudget(values.projectBudget);
    return values as ProjectMaintenanceFormValues;
  });
}

export function parseProjectImportRows(rows: string[][], columns = ProjectImportColumns): ProjectMaintenanceFormValues[] {
  const nonempty = rows.filter((row) => row.some((cell) => cell.trim()));
  if (!nonempty.length) return [];
  const source = createProjectImportSource(nonempty);
  if (source.mapping.includes("projectName")) return mapProjectImportSource(source);
  return mapProjectImportSource({
    originalRows: nonempty,
    headers: columns.map((column) => column.label),
    rows: nonempty,
    mapping: columns.map((column) => column.id),
    hasHeader: false,
  });
}

export async function readProjectImportFile(file: File): Promise<ProjectImportSource> {
  if (file.size > AppMaxFileUploadSizeBytes) throw new Error(`Upload a file smaller than ${AppMaxFileUploadSizeLabel}.`);
  if (/\.xlsx$/i.test(file.name)) {
    const ExcelJS = await import("exceljs");
    const workbook = new ExcelJS.default.Workbook();
    await workbook.xlsx.load(await file.arrayBuffer());
    const sheet = workbook.worksheets[0];
    if (!sheet) throw new Error("The workbook has no worksheets.");
    const rows: string[][] = [];
    sheet.eachRow((row) => {
      const cells: string[] = [];
      row.eachCell({ includeEmpty: true }, (cell, index) => {
        cells[index - 1] = cell.text;
      });
      rows.push(cells);
    });
    return createProjectImportSource(rows);
  }
  if (!/\.(csv|tsv|txt)$/i.test(file.name)) throw new Error("Upload an .xlsx, .csv, .tsv, or .txt file.");
  return createProjectImportSource(parseClipboardRows((await file.text()).replace(/^\uFEFF/, "")));
}

export async function downloadProjectImportTemplate() {
  const ExcelJS = await import("exceljs");
  const workbook = new ExcelJS.default.Workbook();
  const worksheet = workbook.addWorksheet("Projects");
  const headers = ProjectImportColumns.map((column) => column.label);
  worksheet.addRow(headers);
  worksheet.columns = headers.map(() => ({ width: 24 }));
  addImportTemplateSelections(workbook, worksheet, headers, { Status: ["Active", "Inactive"] });
  const buffer = await workbook.xlsx.writeBuffer();
  downloadBlob(new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), "projects-import-template.xlsx");
}
