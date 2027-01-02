import { addImportTemplateSelections, accountTemplateSelections } from "@gr8books/frontend/shared/data/imports/ImportTemplateSelections";
import type {
  Services,
  ServicesFormValues,
  ServicesImportCellErrors,
  ServicesImportColumnId,
  ServicesImportPreviewRow,
  ServicesServiceType,
} from "@gr8books/frontend/products/books/types/financial-setup/services/ServicesTypes";
import {
  ServicesImportDefaultColumnIndexes,
  ServicesImportFieldOrder,
  ServicesImportTemplateHeaders,
  ServicesServiceTypeOptions,
} from "@gr8books/frontend/products/books/constants/financial-setup/services/ServicesConstants";
import { getFinancialSetupImportHeaderField, ServicesImportHeaderAliases } from "@gr8books/frontend/products/books/constants/financial-setup/FinancialSetupImportAliases";
import {
  ModuleImportDefaultMaxFileSizeBytes,
  ModuleImportDefaultMinFileSizeBytes,
} from "@gr8books/frontend/shared/constants/module/ModuleImportConstants";
import { downloadBlob } from "@gr8books/frontend/shared/services/export/ModuleTableExportDownload";
import { formatFileSize } from "@gr8books/frontend/shared/utils/file.util";
import type { ModuleChartAccount } from "@gr8books/frontend/shared/data/accounts/ModuleChartAccountsData";
import { getModuleImportOptionValue, isModuleImportOptionValue } from "@gr8books/frontend/shared/utils/module-import.util";

export const ServicesInitialFormValues: ServicesFormValues = {
  serviceName: "",
  serviceType: "Sale of Service",
  description: "",
  status: "Active",
  accountSetupMode: "Existing",
  revenueCoaId: "",
  accountCoaId: "",
  expenseParentCoaId: "",
};

export function createServicesFormValues(service: Services): ServicesFormValues {
  return {
    serviceName: service.serviceName,
    serviceType: service.serviceType,
    description: service.description,
    status: service.status,
    accountSetupMode: service.accountSetupMode,
    revenueCoaId: service.accountSetupMode === "Existing" ? service.revenueCoaId : "",
    accountCoaId: service.accountCoaId || service.revenueCoaId,
    expenseParentCoaId: "",
  };
}

export function updateServicesFromForm(
  service: Services,
  values: ServicesFormValues,
): Services {
  return {
    ...service,
    ...values,
    serviceName: values.serviceName.trim(),
    serviceType: values.serviceType,
    description: values.description.trim(),
    revenueAccountTitle:
      values.accountSetupMode === "Auto" ? buildGeneratedServiceRevenueAccountTitle(values.serviceName) : service.revenueAccountTitle,
  };
}

export function buildGeneratedServiceRevenueAccountTitle(serviceName: string) {
  return `${serviceName.trim()}`;
}

export function getServicesTableMinWidthClassName(visibleColumnCount: number) {
  if (visibleColumnCount >= 9) return "min-w-[126rem]";
  if (visibleColumnCount >= 8) return "min-w-[112rem]";
  if (visibleColumnCount >= 7) return "min-w-[98rem]";
  if (visibleColumnCount >= 6) return "min-w-[84rem]";
  return "min-w-[68rem]";
}

export function createBlankServicesImportRow(rowNumber: number): ServicesImportPreviewRow {
  return {
    cellErrors: {},
    id: `services-import-preview-${rowNumber}-${Date.now()}`,
    rowErrors: [],
    rowNumber,
    service: {
      accountSetupMode: "Auto",
      description: "",
      revenueCoaId: "",
      expenseParentCoaId: "",
      accountCode: "",
      accountTitle: "",
      serviceName: "",
      serviceType: "Sale of Service",
      status: "Active",
    },
  };
}

export function getNextServicesImportRowNumber(rows: ServicesImportPreviewRow[]) {
  return Math.max(0, ...rows.map((row) => row.rowNumber)) + 1;
}

export function renumberServicesImportRows(rows: ServicesImportPreviewRow[]) {
  return rows.map((row, index) => ({ ...row, rowNumber: index + 1 }));
}

export function normalizeServicesName(value: string) {
  return value.trim().replace(/\s+/g, " ").toLowerCase();
}

export function normalizeImportedServicesCellValue(field: ServicesImportColumnId, value: string) {
  if (field === "status") {
    if (!value.trim() || /^(active|yes|true|1)$/i.test(value.trim())) return "Active";
    if (/^(inactive|no|false|0)$/i.test(value.trim())) return "Inactive";
  }
  if (field === "serviceType") {
    return normalizeImportedServicesServiceType(value);
  }
  return value;
}

export async function downloadServicesImportTemplate(accounts: readonly { accountCode: string; accountTitle: string }[] = []) {
  try {
    const ExcelJS = await import("exceljs");
    const workbook = new ExcelJS.default.Workbook();
    const worksheet = workbook.addWorksheet("Services");

    worksheet.addRow(ServicesImportTemplateHeaders);
    for (let rowNumber = 2; rowNumber <= 101; rowNumber += 1) {
      worksheet.getCell(`B${rowNumber}`).dataValidation = {
        allowBlank: false,
        formulae: [`"${ServicesServiceTypeOptions.join(",")}"`],
        showErrorMessage: true,
        type: "list",
      };
    }
    worksheet.columns = [{ width: 30 }, { width: 18 }, { width: 42 }, { width: 18 }, { width: 36 }, { width: 15 }];

    addImportTemplateSelections(workbook, worksheet, ServicesImportTemplateHeaders, { "Type of Service": ServicesServiceTypeOptions, "Status": ["Active", "Inactive"], ...accountTemplateSelections(accounts) });
    const buffer = await workbook.xlsx.writeBuffer();

    downloadBlob(
      new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
      "services-import-template.xlsx",
    );
  } catch {
    downloadBlob(
      new Blob([createImportTemplateCsv(ServicesImportTemplateHeaders)], {
        type: "text/csv;charset=utf-8",
      }),
      "services-import-template.csv",
    );
  }
}

export async function readServicesImportFileText(file: File) {
  const fileName = file.name.toLowerCase();

  if (fileName.endsWith(".xlsx")) {
    return formatImportRowsAsText(await readImportXlsxRows(await file.arrayBuffer()));
  }

  if (fileName.endsWith(".csv") || fileName.endsWith(".tsv") || fileName.endsWith(".txt")) {
    return (await file.text()).trim();
  }

  throw new Error("Please upload an .xlsx, .csv, .tsv, or .txt file.");
}

export function parseServicesImportText(text: string, startRowNumber = 1): ServicesImportPreviewRow[] {
  const rows = parseImportTabularRows(text).filter((row) => row.some((cell) => cell.trim() !== ""));

  if (rows.length === 0) return [];

  const headerIndexes = getServicesImportHeaderIndexes(rows[0]);
  const indexes = headerIndexes ?? ServicesImportDefaultColumnIndexes;
  const dataRows = headerIndexes ? rows.slice(1) : rows;
  const importBatchId = Date.now();

  return dataRows
    .filter((row) => row.some((cell) => cell.trim() !== ""))
    .map((row, index) => {
      const rowNumber = startRowNumber + index;

      return {
        cellErrors: {},
        id: `services-import-preview-${rowNumber}-${importBatchId}-${index}`,
        rowErrors: [],
        rowNumber,
        service: {
          accountSetupMode: "Auto",
          description: getImportedValue(row, indexes.description),
          revenueCoaId: "",
          expenseParentCoaId: "",
          accountCode: getImportedValue(row, indexes.accountCode),
          accountTitle: getImportedValue(row, indexes.accountTitle),
          serviceName: getImportedValue(row, indexes.serviceName),
          serviceType: normalizeImportedServicesServiceType(getImportedValue(row, indexes.serviceType)),
          status: normalizeImportedServicesCellValue("status", getImportedValue(row, indexes.status)) as "Active" | "Inactive",
        },
      };
    });
}

export function validateServicesImportRows(
  rows: ServicesImportPreviewRow[],
  existingServices: Services[],
  accounts: ModuleChartAccount[] = [],
  accountsReady = true,
) {
  const existingNames = new Map(
    existingServices.map((service) => [normalizeServicesName(service.serviceName), service.serviceName]),
  );
  const importedNameCounts = new Map<string, number>();

  rows.forEach((row) => {
    const normalizedName = normalizeServicesName(row.service.serviceName);

    if (normalizedName) {
      importedNameCounts.set(normalizedName, (importedNameCounts.get(normalizedName) ?? 0) + 1);
    }
  });

  return rows.map((row) => {
    const cellErrors: ServicesImportCellErrors = {};
    const normalizedName = normalizeServicesName(row.service.serviceName);

    if (!row.service.serviceName.trim()) {
      cellErrors.serviceName = ["Service name is required."];
    }
    if (row.service.serviceName.trim().length > 150) cellErrors.serviceName = [...(cellErrors.serviceName ?? []), "Service name must be 150 characters or fewer."];
    if (row.service.status !== "Active" && row.service.status !== "Inactive") cellErrors.status = ["Choose Active or Inactive."];

    const existingName = existingNames.get(normalizedName);

    if (existingName) {
      cellErrors.serviceName = [...(cellErrors.serviceName ?? []), `Service already exists: ${existingName}.`];
    }

    if (normalizedName && (importedNameCounts.get(normalizedName) ?? 0) > 1) {
      cellErrors.serviceName = [...(cellErrors.serviceName ?? []), "Duplicate name in import."];
    }

    if (!isModuleImportOptionValue(row.service.serviceType, ServicesServiceTypeOptions)) {
      cellErrors.serviceType = ["Choose Purchase of Service or Sale of Service."];
    }

    if (row.service.description.trim().length > 500) {
      cellErrors.description = ["Description must be 500 characters or fewer."];
    }

    const values = { ...row.service };
    const key = (value: string) => value.trim().toLowerCase();
    const code = key(values.accountCode);
    const title = key(values.accountTitle);
    const byCode = code ? accounts.find((account) => key(account.accountNumber) === code || key(account.id) === code) : undefined;
    const titleMatches = title ? accounts.filter((account) => key(account.accountName) === title) : [];
    const byTitle = byCode && titleMatches.some((account) => account.id === byCode.id) ? byCode : titleMatches[0];
    values.accountSetupMode = "Auto";
    values.revenueCoaId = "";
    values.expenseParentCoaId = "";
    if (!code && !title) {
      cellErrors.accountCode = ["Enter an existing Account Code or Account Title."];
      cellErrors.accountTitle = ["Select an active posting account from Chart of Accounts."];
    } else if (!accountsReady) {
      cellErrors.accountTitle = ["Chart of Accounts suggestions are unavailable."];
    } else {
      if (code && !byCode) cellErrors.accountCode = ["Account Code was not found in Chart of Accounts."];
      if (title && !byTitle) cellErrors.accountTitle = ["Account Title was not found in Chart of Accounts."];
      if (!code && titleMatches.length > 1) cellErrors.accountTitle = ["Multiple accounts have this title. Enter Account Code to choose one."];
      if (byCode && byTitle && byCode.id !== byTitle.id) {
        cellErrors.accountCode = ["Account Code and Account Title refer to different accounts."];
        cellErrors.accountTitle = ["Account Code and Account Title refer to different accounts."];
      }
      const account = byCode ?? byTitle;
      if (account && !cellErrors.accountCode && !cellErrors.accountTitle) {
        values.accountCode = account.accountNumber;
        values.accountTitle = account.accountName;
        values.accountSetupMode = "Existing";
        values.revenueCoaId = account.id;
      }
    }
    return { ...row, service: values, cellErrors };
  });
}

export function serviceImportRowHasErrors(row: ServicesImportPreviewRow) {
  return row.rowErrors.length > 0 || Object.values(row.cellErrors).some((errors) => Boolean(errors?.length));
}

export function validateServicesImportFileSize(file: File) {
  if (file.size < ModuleImportDefaultMinFileSizeBytes) {
    return `Upload a file larger than ${formatFileSize(ModuleImportDefaultMinFileSizeBytes)}.`;
  }

  if (file.size > ModuleImportDefaultMaxFileSizeBytes) {
    return `Upload a file up to ${formatFileSize(ModuleImportDefaultMaxFileSizeBytes)}.`;
  }

  return null;
}

export function isServicesImportGridPasteTarget(target: EventTarget | null) {
  return !(target instanceof HTMLInputElement || target instanceof HTMLSelectElement || target instanceof HTMLTextAreaElement);
}

export function parseImportTabularRows(text: string) {
  const normalizedText = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");

  return normalizedText.includes("\t")
    ? normalizedText.split("\n").map((line) => line.split("\t").map((cell) => cell.trim()))
    : parseImportCsvRows(normalizedText);
}

export function waitForNextServicesImportBatch() {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, 75);
  });
}

function normalizeImportedServicesServiceType(value: string): ServicesServiceType {
  const normalized = value.trim().toLowerCase();

  if (!normalized || normalized === "sales" || normalized === "sale" || normalized === "saleofservice") {
    return "Sale of Service";
  }
  if (normalized === "purchases" || normalized === "purchase" || normalized === "purchaseofservice") return "Purchase of Service";

  return (getModuleImportOptionValue(value, ServicesServiceTypeOptions) ?? value) as ServicesServiceType;
}

function getServicesImportHeaderIndexes(row: string[]) {
  const indexes: Partial<Record<ServicesImportColumnId, number>> = {};

  row.forEach((cell, index) => {
    const key = getFinancialSetupImportHeaderField(cell, ServicesImportTemplateHeaders, ServicesImportFieldOrder, ServicesImportHeaderAliases);

    if (key) indexes[key] = index;
  });

  return Object.keys(indexes).length >= 2 ? indexes : null;
}

function parseImportCsvRows(text: string) {
  const rows: string[][] = [];
  let cell = "";
  let row: string[] = [];
  let isQuoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    const nextChar = text[index + 1];

    if (char === '"' && isQuoted && nextChar === '"') {
      cell += '"';
      index += 1;
      continue;
    }

    if (char === '"') {
      isQuoted = !isQuoted;
      continue;
    }

    if (char === "," && !isQuoted) {
      row.push(cell.trim());
      cell = "";
      continue;
    }

    if (char === "\n" && !isQuoted) {
      row.push(cell.trim());
      rows.push(row);
      row = [];
      cell = "";
      continue;
    }

    cell += char;
  }

  row.push(cell.trim());
  rows.push(row);

  return rows;
}

async function readImportXlsxRows(buffer: ArrayBuffer) {
  const ExcelJS = await import("exceljs");
  const workbook = new ExcelJS.default.Workbook();

  await workbook.xlsx.load(buffer);

  const worksheet = workbook.worksheets[0];

  if (!worksheet) throw new Error("No worksheet was found in the Excel file.");

  const rows: string[][] = [];

  worksheet.eachRow({ includeEmpty: false }, (row) => {
    const cells: string[] = [];

    row.eachCell({ includeEmpty: true }, (cell, columnNumber) => {
      cells[columnNumber - 1] = formatImportExcelCellValue(cell.value, cell.text);
    });
    rows.push(cells);
  });

  return rows;
}

function formatImportRowsAsText(rows: string[][]) {
  return rows
    .filter((row) => row.some((cell) => String(cell ?? "").trim() !== ""))
    .map((row) =>
      row
        .map((cell) =>
          String(cell ?? "")
            .replace(/\r?\n/g, " ")
            .trim(),
        )
        .join("\t"),
    )
    .join("\n");
}

function formatImportExcelCellValue(value: unknown, displayText?: string) {
  const normalizedDisplayText = String(displayText ?? "")
    .replace(/\r?\n/g, " ")
    .trim();

  if (normalizedDisplayText) return normalizedDisplayText;
  if (value == null) return "";
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).replace(/\r?\n/g, " ").trim();
}

function createImportTemplateCsv(headers: string[]) {
  return [headers].map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n");
}

function getImportedValue(row: string[], index?: number) {
  return typeof index === "number" ? String(row[index] ?? "").trim() : "";
}
