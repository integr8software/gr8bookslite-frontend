import type { ItemImportColumnId } from "@gr8books/frontend/products/books/types/item-management/items/ItemImportTypes";
import { ItemTypeOptions } from "@gr8books/frontend/products/books/constants/item-management/items/ItemManagementConstants";
import { addImportTemplateSelections } from "@gr8books/frontend/shared/data/imports/ImportTemplateSelections";
import { ModuleImportUnsupportedFileMessage } from "@gr8books/frontend/shared/constants/module/ModuleImportConstants";
import { isExcelWorkbookFileName } from "@gr8books/frontend/shared/utils/file.util";
import { ItemImportColumns } from "@gr8books/frontend/products/books/constants/item-management/items/ItemImportConstants";
import type { ItemFormValues } from "@gr8books/frontend/products/books/types/item-management/items/ItemImportTypes";
import { AppMaxFileUploadSizeBytes, AppMaxFileUploadSizeLabel } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { parseClipboardRows } from "@gr8books/frontend/shared/utils/clipboard.util";

export function parseItemImportRows(rows: string[][], columns = ItemImportColumns): ItemFormValues[] {
  const nonempty = rows.filter((row) => row.some((cell) => cell.trim()));
  if (!nonempty.length) return [];
  const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, "");
  const header = nonempty[0].map(normalize);
  const hasHeader = header.includes("itemname") || header.includes("name");
  const mappedColumns = columns;
  const headerAliases: Partial<Record<keyof ItemFormValues, string[]>> = {
    code: ["itemcode"],
    primaryCategory: ["category", "primarycategory", "categoryid"],
    uom: ["uom", "unitofmeasure", "unitofmeasurementid"],
    taxTreatment: ["vattype", "taxclassification", "taxtreatment"],
  };
  const indexes = mappedColumns.map((column, index) =>
    hasHeader ? header.findIndex((value) => value === normalize(column.id) || value === normalize(column.label) || headerAliases[column.id]?.includes(value)) : index,
  );
  return (hasHeader ? nonempty.slice(1) : nonempty).map((row) => {
    const values = {
      code: "",
      name: "",
      itemType: "",
      uom: "",
      primaryCategory: "",
      brand: "",
      cost: "",
      wholesalePrice: "",
      wholesaleQuantity: "",
      promoPrice: "",
      discount: "",
      taxTreatment: "",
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
    return values as ItemFormValues;
  });
}

export async function readItemImportFile(file: File, columns = ItemImportColumns) {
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
    return parseItemImportRows(rows, columns);
  }
  if (!/\.(csv|tsv|txt)$/i.test(file.name)) throw new Error(ModuleImportUnsupportedFileMessage);
  return parseItemImportRows(parseClipboardRows((await file.text()).replace(/^\uFEFF/, "")), columns);
}

export async function downloadItemImportTemplate(columns = ItemImportColumns, fileName = "items-import-template.xlsx", selections: Partial<Record<ItemImportColumnId, readonly string[]>> = {}, references: readonly { field: string; id: string; name: string }[] = []) {
  const ExcelJS = await import("exceljs");
  const workbook = new ExcelJS.default.Workbook();
  const sheet = workbook.addWorksheet("Items");
  sheet.addRow(columns.map((column) => column.label));
  sheet.columns = columns.map(() => ({ width: 24 }));
  sheet.getRow(1).font = { bold: true };
  const statusColumn = columns.findIndex((column) => column.id === "status") + 1;
  if (statusColumn > 0) for (let index = 2; index <= 101; index++) {
    sheet.getCell(index, statusColumn).dataValidation = {
      type: "list", allowBlank: true, formulae: ['"Active,Inactive"'], showErrorMessage: true,
    };
  }
  addImportTemplateSelections(workbook, sheet, columns.map((column) => column.label), Object.fromEntries(columns.map((column) => [column.label, selections[column.id] ?? (column.id === "status" ? ["Active", "Inactive"] : column.id === "itemType" ? ItemTypeOptions : [])])));
  if (references.length) {
    const referenceSheet = workbook.addWorksheet("Reference IDs");
    referenceSheet.addRow(["Field", "ID", "Name"]);
    referenceSheet.getRow(1).font = { bold: true };
    referenceSheet.columns = [{ width: 24 }, { width: 24 }, { width: 40 }];
    references.forEach((reference) => referenceSheet.addRow([reference.field, reference.id, reference.name]));
  }
  const buffer = await workbook.xlsx.writeBuffer();
  const url = URL.createObjectURL(new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
