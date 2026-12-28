import type {
  ProjectMaintenancePermissions,
  ProjectMaintenanceStatus,
} from "@gr8books/frontend/products/books/types/financial-setup/project-maintenance/ProjectMaintenanceTypes";

export type ProjectTemplate = {
  id: string;
  templateName: string;
  projectName: string;
  projectBudget: number | null;
  address: string;
  description: string;
  status: ProjectMaintenanceStatus;
  createdBy: string | null;
  createdAt: string;
  updatedBy: string | null;
  updatedAt: string | null;
};

export type ProjectTemplateFormValues = {
  templateName: string;
  projectName: string;
  projectBudget: string;
  address: string;
  description: string;
  status: ProjectMaintenanceStatus;
};

export type ProjectTemplateFormErrors = Partial<Record<keyof ProjectTemplateFormValues, string>>;

export type ProjectTemplateListResult = {
  templates: ProjectTemplate[];
  permissions: ProjectMaintenancePermissions;
};

export type ProjectMaintenanceTab = "projects" | "templates";

export type ProjectTemplateDrawerState = { mode: "add" } | { mode: "edit"; template: ProjectTemplate } | null;

export type ProjectTemplateImportColumnId = keyof ProjectTemplateFormValues;
export type ProjectTemplateImportRow = ProjectTemplateFormValues & { id: string };
export type ProjectTemplateImportMode = "all-rows" | "all-valid" | "selected-valid";
