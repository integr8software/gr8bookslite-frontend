import {
  ProjectTemplateImportColumns,
  ProjectTemplateImportHeaders,
} from "@gr8books/frontend/products/books/constants/financial-setup/project-maintenance/ProjectTemplateConstants";
import {
  normalizeProjectImportBudget,
  normalizeProjectImportStatus,
} from "@gr8books/frontend/products/books/data/financial-setup/project-maintenance/ProjectMaintenanceImportNormalization";
import type { ProjectMaintenanceFormValues } from "@gr8books/frontend/products/books/types/financial-setup/project-maintenance/ProjectMaintenanceTypes";
import type {
  ProjectTemplate,
  ProjectTemplateFormValues,
  ProjectTemplateImportColumnId,
} from "@gr8books/frontend/products/books/types/financial-setup/project-maintenance/ProjectTemplateTypes";
import { downloadBlob } from "@gr8books/frontend/shared/services/export/ModuleTableExportDownload";
import { parseClipboardRows } from "@gr8books/frontend/shared/utils/clipboard.util";

export const ProjectTemplateInitialFormValues: ProjectTemplateFormValues = {
  templateName: "",
  projectName: "",
  projectBudget: "",
  address: "",
  description: "",
  status: "Active",
};

export function createProjectTemplateFormValues(template: ProjectTemplate): ProjectTemplateFormValues {
  return {
    templateName: template.templateName,
    projectName: template.projectName,
    projectBudget: template.projectBudget === null ? "" : String(template.projectBudget),
    address: template.address,
    description: template.description,
    status: template.status,
  };
}

/** Blank template defaults keep the current value. The project code is never copied. */
export function applyProjectTemplateToForm(values: ProjectMaintenanceFormValues, template: ProjectTemplate): ProjectMaintenanceFormValues {
  return {
    ...values,
    projectName: template.projectName || values.projectName,
    projectBudget: template.projectBudget === null ? values.projectBudget : String(template.projectBudget),
    address: template.address || values.address,
    description: template.description || values.description,
    status: template.status,
  };
}

export function filterProjectTemplates(templates: ProjectTemplate[], query: string) {
  const search = query.trim().toLowerCase();
  if (!search) return templates;

  return templates.filter((template) =>
    [template.templateName, template.projectName, template.projectBudget, template.address, template.description, template.status]
      .join(" ")
      .toLowerCase()
      .includes(search),
  );
}

export function normalizeProjectTemplateImportCell(field: ProjectTemplateImportColumnId, value: string) {
  if (field === "status") return normalizeProjectImportStatus(value);
  if (field === "projectBudget") return normalizeProjectImportBudget(value);
  return value;
}

/** Reads the canonical CSV made by the shared header-mapping step. */
export function parseProjectTemplateImportCsv(text: string): ProjectTemplateFormValues[] {
  return parseClipboardRows(text)
    .slice(1)
    .map((cells) => {
      const values: Record<string, string> = { ...ProjectTemplateInitialFormValues };
      ProjectTemplateImportColumns.forEach((column, index) => {
        values[column.id] = normalizeProjectTemplateImportCell(column.id, cells[index] ?? "");
      });
      return values as ProjectTemplateFormValues;
    });
}

export async function downloadProjectTemplateImportFile() {
  const ExcelJS = await import("exceljs");
  const workbook = new ExcelJS.default.Workbook();
  const worksheet = workbook.addWorksheet("Project Templates");
  worksheet.addRow(ProjectTemplateImportHeaders).font = { bold: true };
  worksheet.columns = [{ width: 28 }, { width: 28 }, { width: 18 }, { width: 36 }, { width: 36 }, { width: 14 }];
  for (let row = 2; row <= 101; row += 1) {
    worksheet.getCell(`F${row}`).dataValidation = { allowBlank: true, formulae: ['"Active,Inactive"'], showErrorMessage: true, type: "list" };
  }
  const buffer = await workbook.xlsx.writeBuffer();
  downloadBlob(
    new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }),
    "project-templates-import.xlsx",
  );
}
