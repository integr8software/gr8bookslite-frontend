import type { ProjectImportColumnId } from "@gr8books/frontend/products/books/types/financial-setup/project-maintenance/ProjectMaintenanceTypes";

export const ProjectImportColumns: { id: ProjectImportColumnId; label: string }[] = [
  { id: "projectName", label: "Project Name" },
  { id: "projectBudget", label: "Project Budget" },
  { id: "address", label: "Address" },
  { id: "projectManager", label: "Project Manager" },
  { id: "description", label: "Description" },
  { id: "status", label: "Status" },
];
export const ProjectImportPageSize = 20;
export const ProjectImportMappingStorageKey = "gr8books:project-import-mappings";

export const ProjectImportHeaderAliases: Record<ProjectImportColumnId, string[]> = {
  projectName: ["project name", "name of project", "project title", "proj name", "proj title", "job name", "title", "name"],
  projectBudget: ["project budget", "proj budget", "budget", "budget amount", "budget amt", "approved budget", "amount", "estimated cost", "cost"],
  address: ["address", "project address", "proj address", "site address", "location", "project location", "project site", "site"],
  projectManager: ["project manager", "proj manager", "manager", "project head", "project lead", "pm"],
  description: ["description", "project description", "project details", "details", "notes", "remarks", "scope of work"],
  status: ["status", "project status", "active status", "is active", "state"],
};

export const ProjectImportColumnWidths: Record<ProjectImportColumnId, number> = {
  projectName: 260,
  projectBudget: 180,
  address: 280,
  projectManager: 220,
  description: 280,
  status: 160,
};
