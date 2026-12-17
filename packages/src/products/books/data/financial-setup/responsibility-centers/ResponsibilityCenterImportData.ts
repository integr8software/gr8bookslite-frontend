import {
  ResponsibilityCenterImportFields,
  ResponsibilityCenterImportHeaders,
} from "@gr8books/frontend/products/books/constants/financial-setup/responsibility-centers/ResponsibilityCenterConstants";
import type {
  ResponsibilityCenterImportField,
  ResponsibilityCenterImportRow,
  ResponsibilityCenterImportValues,
  ResponsibilityCenter,
  ResponsibilityCenterClassification,
  ResponsibilityCenterTypeOption,
} from "@gr8books/frontend/products/books/types/financial-setup/responsibility-centers/ResponsibilityCenterTypes";
import { downloadBlob } from "@gr8books/frontend/shared/services/export/ModuleTableExportDownload";
import { getFinancialSetupImportHeaderField, ResponsibilityCenterImportHeaderAliases } from "@gr8books/frontend/products/books/constants/financial-setup/FinancialSetupImportAliases";

export function createBlankResponsibilityCenterImportRow(rowNumber: number): ResponsibilityCenterImportRow {
  return {
    id: `rc-import-${Date.now()}-${crypto.randomUUID()}`,
    rowNumber,
    values: { code: "", name: "", classification: "", type: "", parent: "", manager: "", status: "Active", description: "" },
    cellErrors: {},
    rowErrors: [],
  };
}

export function parseResponsibilityCenterImportText(text: string, startRowNumber = 1): ResponsibilityCenterImportRow[] {
  const rows = parseResponsibilityCenterImportCells(text).filter((row) => row.some((cell) => cell.trim()));
  if (!rows.length) return [];
  const headerMap = getHeaderMap(rows[0]);
  const dataRows = headerMap ? rows.slice(1) : rows;
  return dataRows.filter((row) => row.some((cell) => cell.trim())).map((cells, index) => {
    const preview = createBlankResponsibilityCenterImportRow(startRowNumber + index);
    const values = { ...preview.values };
    ResponsibilityCenterImportFields.forEach((field, fieldIndex) => {
      const columnIndex = headerMap ? headerMap[field] : fieldIndex;
      values[field] = typeof columnIndex === "number" ? cells[columnIndex]?.trim() ?? "" : "";
    });
    values.status = normalizeResponsibilityCenterImportStatus(values.status);
    return { ...preview, values };
  });
}

export function normalizeResponsibilityCenterImportStatus(value: string) {
  if (!value.trim() || /^(active|yes|true|1)$/i.test(value.trim())) return "Active";
  if (/^(inactive|no|false|0)$/i.test(value.trim())) return "Inactive";
  return value;
}

export function parseResponsibilityCenterImportCells(text: string): string[][] {
  const normalized = text.replace(/\r\n?/g, "\n");
  if (normalized.includes("\t")) return normalized.split("\n").map((line) => line.split("\t").map((cell) => cell.trim()));
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let index = 0; index < normalized.length; index += 1) {
    const char = normalized[index];
    if (char === '"') {
      if (quoted && normalized[index + 1] === '"') { cell += '"'; index += 1; }
      else quoted = !quoted;
    } else if (char === "," && !quoted) {
      row.push(cell.trim()); cell = "";
    } else if (char === "\n" && !quoted) {
      row.push(cell.trim()); rows.push(row); row = []; cell = "";
    } else cell += char;
  }
  row.push(cell.trim()); rows.push(row);
  return rows;
}

function getHeaderMap(row: string[]): Partial<Record<ResponsibilityCenterImportField, number>> | null {
  const map: Partial<Record<ResponsibilityCenterImportField, number>> = {};
  row.forEach((cell, index) => {
    const field = getFinancialSetupImportHeaderField(cell, ResponsibilityCenterImportHeaders, ResponsibilityCenterImportFields, ResponsibilityCenterImportHeaderAliases);
    if (field) map[field] = index;
  });
  return map.name !== undefined && Object.keys(map).length >= 2 ? map : null;
}

export async function readResponsibilityCenterImportFile(file: File): Promise<string> {
  if (file.name.toLowerCase().endsWith(".xlsx")) {
    const ExcelJS = await import("exceljs");
    const workbook = new ExcelJS.default.Workbook();
    await workbook.xlsx.load(await file.arrayBuffer());
    const sheet = workbook.worksheets[0];
    if (!sheet) throw new Error("The workbook has no worksheet.");
    const rows: string[][] = [];
    sheet.eachRow({ includeEmpty: false }, (row) => {
      const cells: string[] = [];
      row.eachCell({ includeEmpty: true }, (cell, column) => {
        cells[column - 1] = cell.text.trim();
      });
      rows.push(cells);
    });
    return rows.map((row) => row.join("\t")).join("\n");
  }
  if (/\.(csv|tsv|txt)$/i.test(file.name)) return file.text();
  throw new Error("Upload an .xlsx, .csv, .tsv, or .txt file.");
}

export async function downloadResponsibilityCenterImportTemplate(
  classifications: ResponsibilityCenterClassification[],
  types: ResponsibilityCenterTypeOption[],
  centers: ResponsibilityCenter[],
) {
  try {
    const ExcelJS = await import("exceljs");
    const workbook = new ExcelJS.default.Workbook();
    const sheet = workbook.addWorksheet("Responsibility Centers");
    sheet.addRow([...ResponsibilityCenterImportHeaders]);
    sheet.columns = [{ width: 20 }, { width: 30 }, { width: 22 }, { width: 22 }, { width: 24 }, { width: 24 }, { width: 14 }, { width: 48 }];
    sheet.views = [{ state: "frozen", ySplit: 1 }];
    sheet.getRow(1).font = { bold: true };

    const activeClassifications = classifications.filter((item) => item.status === "ACTIVE");
    const activeTypes = types.filter((item) => item.status === "ACTIVE" &&
      activeClassifications.some((classification) => classification.id === item.classificationId));
    const options = workbook.addWorksheet("Options");
    options.addRow(["Classification", "Type List", "Classification Code", "Tracking Behavior", "Type", "Type Classification", "Type Prefix", "Type Description", "Parent Code", "Parent Name", "Parent Classification", "Status"]);
    options.getRow(1).font = { bold: true };
    options.columns = [{ width: 22 }, { width: 16 }, { width: 20 }, { width: 30 }, { width: 24 }, { width: 22 }, { width: 18 }, { width: 45 }, { width: 22 }, { width: 32 }, { width: 24 }, { width: 14 }];
    options.getColumn(2).hidden = true;
    options.views = [{ state: "frozen", ySplit: 1 }];
    const typeLists = workbook.addWorksheet("Type Lists");
    typeLists.state = "veryHidden";
    activeClassifications.forEach((classification, index) => {
      const column = index + 1;
      const matchingTypes = activeTypes.filter((type) => type.classificationId === classification.id);
      typeLists.getCell(1, column).value = classification.name;
      matchingTypes.forEach((type, typeIndex) => { typeLists.getCell(typeIndex + 2, column).value = type.name; });
      workbook.definedNames.add(`'Type Lists'!$${typeLists.getColumn(column).letter}$2:$${typeLists.getColumn(column).letter}$${Math.max(2, matchingTypes.length + 1)}`, `RCTypes${column}`);
    });
    typeLists.getCell(2, activeClassifications.length + 1).value = "";
    const emptyTypeColumn = typeLists.getColumn(activeClassifications.length + 1).letter;
    workbook.definedNames.add(`'Type Lists'!$${emptyTypeColumn}$2`, "RCEmptyTypes");
    const parentCenters = centers.filter((center) => center.code.trim());
    const optionCount = Math.max(activeClassifications.length, activeTypes.length, parentCenters.length, 2);
    for (let index = 0; index < optionCount; index += 1) {
      options.addRow([
        activeClassifications[index]?.name ?? "",
        activeClassifications[index] ? `RCTypes${index + 1}` : "",
        activeClassifications[index]?.code ?? "",
        activeClassifications[index]?.trackingBehavior ?? "",
        activeTypes[index]?.name ?? "",
        activeTypes[index]?.classificationName ?? "",
        activeTypes[index]?.codePrefix ?? "",
        activeTypes[index]?.description ?? "",
        parentCenters[index]?.code ?? "",
        parentCenters[index]?.name ?? "",
        parentCenters[index]?.classificationName ?? "",
        index === 0 ? "Active" : index === 1 ? "Inactive" : "",
      ]);
    }
    const addDropdown = (column: string, count: number, name: string) => {
      if (count > 0) workbook.definedNames.add(`Options!$${column}$2:$${column}$${count + 1}`, name);
      return count > 0 ? name : null;
    };
    const classificationList = addDropdown("A", activeClassifications.length, "RCClassifications");
    if (activeClassifications.length) workbook.definedNames.add(`Options!$A$2:$B$${activeClassifications.length + 1}`, "RCClassificationTypeMap");
    const parentList = addDropdown("I", parentCenters.length, "RCParents");
    const statusList = addDropdown("L", 2, "RCStatuses");
    for (let rowNumber = 2; rowNumber <= 501; rowNumber += 1) {
      for (const [column, name, required, message] of [
        ["C", classificationList, true, "Choose a classification from the Options sheet."],
        ["D", classificationList ? `INDIRECT(IFERROR(VLOOKUP($C${rowNumber},RCClassificationTypeMap,2,FALSE),"RCEmptyTypes"))` : null, true, "Choose a type that belongs to the selected classification."],
        ["E", parentList, false, "Choose an existing parent code, or leave blank."],
        ["G", statusList, true, "Choose Active or Inactive."],
      ] as const) {
        if (!name) continue;
        sheet.getCell(`${column}${rowNumber}`).dataValidation = {
          type: "list",
          allowBlank: !required,
          formulae: [name],
          // A new center from an earlier template row is also a valid parent.
          showErrorMessage: column !== "E",
          errorStyle: "error",
          errorTitle: "Invalid selection",
          error: message,
        };
      }
    }
    const buffer = await workbook.xlsx.writeBuffer();
    downloadBlob(new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), "responsibility-centers-import-template.xlsx");
  } catch {
    downloadBlob(new Blob([[...ResponsibilityCenterImportHeaders].join(",") + "\n"], { type: "text/csv;charset=utf-8" }), "responsibility-centers-import-template.csv");
  }
}

export function responsibilityCenterImportRowHasErrors(row: ResponsibilityCenterImportRow) {
  return row.rowErrors.length > 0 || Object.values(row.cellErrors).some((errors) => Boolean(errors?.length));
}

export function isBlankResponsibilityCenterImportRow(values: ResponsibilityCenterImportValues) {
  return ResponsibilityCenterImportFields.every((field) => field === "status" || !values[field].trim());
}
