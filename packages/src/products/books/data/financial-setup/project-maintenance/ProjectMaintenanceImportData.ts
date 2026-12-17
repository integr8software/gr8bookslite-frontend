import { ModuleImportUnsupportedFileMessage } from "@gr8books/frontend/shared/constants/module/ModuleImportConstants";
import { isExcelWorkbookFileName } from "@gr8books/frontend/shared/utils/file.util";
import { ProjectImportColumns } from "@gr8books/frontend/products/books/constants/financial-setup/project-maintenance/ProjectMaintenanceImportConstants";
import type { ProjectMaintenanceFormValues } from "@gr8books/frontend/products/books/types/financial-setup/project-maintenance/ProjectMaintenanceTypes";
import { AppMaxFileUploadSizeBytes, AppMaxFileUploadSizeLabel } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { parseClipboardRows } from "@gr8books/frontend/shared/utils/clipboard.util";

export function parseProjectImportRows(rows: string[][], columns = ProjectImportColumns): ProjectMaintenanceFormValues[] {
  const nonempty = rows.filter((row) => row.some((cell) => cell.trim()));
  if (!nonempty.length) return [];
  const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, "");
  const header = nonempty[0].map(normalize);
  const hasHeader = header.includes("projectname");
  const mappedColumns = hasHeader ? ProjectImportColumns : columns;
  const indexes = mappedColumns.map((column, index) => (hasHeader ? header.indexOf(normalize(column.id)) : index));
  return (hasHeader ? nonempty.slice(1) : nonempty).map((row) => {
    const values = {
      projectCode: "",
      projectName: "",
      projectBudget: "",
      address: "",
      description: "",
      status: "Active",
      ...Object.fromEntries(mappedColumns.map((column, index) => [column.id, (row[indexes[index]] ?? "").trim()])),
    } as Record<string, string>;
    values.status = !values.status
      ? "Active"
      : values.status.toLowerCase() === "active"
        ? "Active"
        : values.status.toLowerCase() === "inactive"
          ? "Inactive"
          : values.status;
    return values as ProjectMaintenanceFormValues;
  });
}

export async function readProjectImportFile(file: File, columns = ProjectImportColumns) {
  if (file.size > AppMaxFileUploadSizeBytes) throw new Error(`Upload a file smaller than ${AppMaxFileUploadSizeLabel}.`);
  if (isExcelWorkbookFileName(file.name)) {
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
    return parseProjectImportRows(rows, columns);
  }
  if (!/\.(csv|tsv|txt)$/i.test(file.name)) throw new Error(ModuleImportUnsupportedFileMessage);
  return parseProjectImportRows(parseClipboardRows((await file.text()).replace(/^\uFEFF/, "")), columns);
}

export async function downloadProjectImportTemplate(columns = ProjectImportColumns) {
  const ExcelJS = await import("exceljs");
  const workbook = new ExcelJS.default.Workbook();
  const sheet = workbook.addWorksheet("Projects");
  sheet.addRow(columns.map((column) => column.label));
  sheet.columns = columns.map(() => ({ width: 24 }));
  sheet.getRow(1).font = { bold: true };
  for (let index = 2; index <= 101; index++) {
    sheet.getCell(index, columns.findIndex((column) => column.id === "status") + 1).dataValidation = {
      type: "list",
      allowBlank: true,
      formulae: ['"Active,Inactive"'],
      showErrorMessage: true,
    };
  }
  const buffer = await workbook.xlsx.writeBuffer();
  const url = URL.createObjectURL(new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "project-details-import-template.xlsx";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
