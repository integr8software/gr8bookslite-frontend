import type { ProjectImportColumnId } from "@gr8books/frontend/products/books/types/financial-maintenance/project-maintenance/ProjectMaintenanceTypes";

export const ProjectImportColumns: { id: ProjectImportColumnId; label: string }[] = [
  { id: "projectName", label: "Project Name" },
  { id: "projectBudget", label: "Project Budget" },
  { id: "address", label: "Address" },
  { id: "description", label: "Description" },
  { id: "status", label: "Status" },
];
export const ProjectImportPageSize = 20;

export const ProjectImportBasicColumns = ProjectImportColumns.filter((column) =>
  ["projectName", "projectBudget", "status"].includes(column.id),
);
export const ProjectImportColumnWidths: Record<ProjectImportColumnId, number> = {
  projectName: 260,
  projectBudget: 180,
  address: 280,
  description: 280,
  status: 160,
};
