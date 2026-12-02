import {
  ProjectImportColumns,
  ProjectImportHeaderAliases,
} from "@gr8books/frontend/products/books/constants/financial-maintenance/project-maintenance/ProjectMaintenanceImportConstants";
import type {
  ProjectImportColumnId,
  ProjectImportSource,
  ProjectMaintenanceFormValues,
} from "@gr8books/frontend/products/books/types/financial-maintenance/project-maintenance/ProjectMaintenanceTypes";
import { AppMaxFileUploadSizeBytes, AppMaxFileUploadSizeLabel } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { parseClipboardRows } from "@gr8books/frontend/shared/utils/clipboard.util";

const normalizeHeader = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, "");

function matchProjectColumn(header: string): ProjectImportColumnId | null {
  const normalized = normalizeHeader(header);
  return ProjectImportColumns.find((column) =>
    [column.id, column.label, ...ProjectImportHeaderAliases[column.id]].some((alias) => normalizeHeader(alias) === normalized),
  )?.id ?? null;
}

export function createProjectImportSource(rows: string[][]): ProjectImportSource {
  const nonempty = rows.filter((row) => row.some((cell) => cell.trim()));
  if (!nonempty.length) return { originalRows: [], headers: [], rows: [], mapping: [], hasHeader: true };
  const width = Math.max(...nonempty.map((row) => row.length));
  const headers = Array.from({ length: width }, (_, index) => nonempty[0][index]?.trim() || `Column ${index + 1}`);
  const used = new Set<ProjectImportColumnId>();
  const mapping = headers.map((header) => {
    const field = matchProjectColumn(header);
    if (!field || used.has(field)) return null;
    used.add(field);
    return field;
  });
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
    values.status = !values.status || values.status.toLowerCase() === "active"
      ? "Active"
      : values.status.toLowerCase() === "inactive"
        ? "Inactive"
        : values.status;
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
