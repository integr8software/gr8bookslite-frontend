import { addImportTemplateSelections } from "@gr8books/frontend/shared/data/imports/ImportTemplateSelections";
import { ModuleImportUnsupportedFileMessage } from "@gr8books/frontend/shared/constants/module/ModuleImportConstants";
import { isExcelWorkbookFileName } from "@gr8books/frontend/shared/utils/file.util";
import { CashAdvanceEmployeeLimitImportHeaders } from "@gr8books/frontend/products/books/constants/financial-setup/cash-advance-employee-limit/CashAdvanceEmployeeLimitConstants";
import { AppMaxFileUploadSizeBytes, AppMaxFileUploadSizeLabel } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { downloadBlob } from "@gr8books/frontend/shared/services/export/ModuleTableExportDownload";

export async function downloadCashAdvanceEmployeeLimitImportTemplate(employees: readonly { code: string; name: string }[] = []) {
  const ExcelJS = await import("exceljs");
  const workbook = new ExcelJS.default.Workbook();
  const worksheet = workbook.addWorksheet("Employee Limits");
  worksheet.addRow([...CashAdvanceEmployeeLimitImportHeaders]);
  addImportTemplateSelections(workbook, worksheet, CashAdvanceEmployeeLimitImportHeaders, { "Employee Code": employees.map((employee) => employee.code) });
  const employeeSheet = workbook.addWorksheet("Employees");
  employeeSheet.addRow(["Employee Code", "Employee Name"]);
  employees.forEach((employee) => employeeSheet.addRow([employee.code, employee.name]));
  const buffer = await workbook.xlsx.writeBuffer();
  downloadBlob(new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), "employee-cash-advance-limits-import-template.xlsx");
}

export async function readCashAdvanceEmployeeLimitImportFile(file: File): Promise<string> {
  if (file.size > AppMaxFileUploadSizeBytes) {
    throw new Error(`File size must not exceed ${AppMaxFileUploadSizeLabel}.`);
  }

  if (isExcelWorkbookFileName(file.name)) {
    const ExcelJS = await import("exceljs");
    const workbook = new ExcelJS.default.Workbook();
    await workbook.xlsx.load(await file.arrayBuffer());
    const worksheet = workbook.worksheets[0];
    if (!worksheet) throw new Error("No worksheet was found in the Excel file.");

    const rows: string[][] = [];
    worksheet.eachRow({ includeEmpty: false }, (row) => {
      const cells: string[] = [];
      row.eachCell({ includeEmpty: true }, (cell, column) => {
        cells[column - 1] = cell.text ?? "";
      });
      rows.push(cells);
    });
    return rows.map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(",")).join("\n");
  }

  if (/\.(csv|tsv|txt)$/i.test(file.name)) {
    return (await file.text()).replace(/^\uFEFF/, "");
  }

  throw new Error(ModuleImportUnsupportedFileMessage);
}
