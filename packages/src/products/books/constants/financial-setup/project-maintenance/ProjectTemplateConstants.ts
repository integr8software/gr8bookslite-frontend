import type { ImportHeaderAliases } from "@gr8books/frontend/shared/data/imports/ImportHeaderMappingCore";
import type { ModuleTabItem } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleTabs";
import type {
  ProjectMaintenanceTab,
  ProjectTemplateImportColumnId,
} from "@gr8books/frontend/products/books/types/financial-setup/project-maintenance/ProjectTemplateTypes";

export const ProjectMaintenanceTabs: readonly ModuleTabItem<ProjectMaintenanceTab>[] = [
  { id: "projects", label: "Projects" },
  { id: "templates", label: "Templates" },
];

export const ProjectTemplateDrawerFormId = "project-template-drawer-form";
export const ProjectTemplateTablePaginationStorageKey = "maintenance:project-template";
export const ProjectTemplateBudgetMaximum = 999_999_999_999.99;

export const ProjectTemplateActionCopy = {
  add: { title: "New Project Template", description: "Save default details that can be reused when creating projects." },
  edit: { title: "Edit Project Template", description: "Update the defaults used for new projects. Existing projects do not change." },
} as const;

export const ProjectTemplateTableColumns = [
  { key: "templateName", label: "Template Name", className: "w-[20%]" },
  { key: "projectName", label: "Project Name", className: "w-[18%]" },
  { key: "projectBudget", label: "Project Budget", className: "w-[14%]" },
  { key: "address", label: "Address", className: "w-[16%]" },
  { key: "description", label: "Description", className: "w-[16%]" },
  { key: "status", label: "Project Status", className: "w-[12%] text-center" },
] as const;

export const ProjectTemplateImportColumns: readonly { id: ProjectTemplateImportColumnId; label: string }[] = [
  { id: "templateName", label: "Template Name" },
  { id: "projectName", label: "Project Name" },
  { id: "projectBudget", label: "Project Budget" },
  { id: "address", label: "Address" },
  { id: "description", label: "Description" },
  { id: "status", label: "Status" },
];

export const ProjectTemplateImportHeaders = ProjectTemplateImportColumns.map((column) => column.label);

export const ProjectTemplateImportColumnWidths: Record<ProjectTemplateImportColumnId, number> = {
  templateName: 240,
  projectName: 240,
  projectBudget: 180,
  address: 260,
  description: 260,
  status: 150,
};

export const ProjectTemplateImportHeaderAliases: ImportHeaderAliases = {
  "Template Name": ["template", "template title", "name of template"],
  "Project Name": ["project title", "name of project", "default project name", "proj name"],
  "Project Budget": ["budget", "budget amount", "default budget", "estimated cost", "approved budget"],
  Address: ["project address", "site address", "location", "project location"],
  Description: ["project description", "details", "notes", "remarks", "scope of work"],
  Status: ["project status", "default status", "active status", "is active"],
};
