import type { ProjectMaintenance, ProjectMaintenanceFormValues } from "@gr8books/frontend/products/books/types/financial-maintenance/project-maintenance/ProjectMaintenanceTypes";

export const ProjectMaintenanceInitialFormValues: ProjectMaintenanceFormValues = {
  projectCode: "",
  projectName: "",
  projectBudget: "",
  address: "",
  description: "",
  status: "Active",
};

export function createProjectMaintenanceFormValues(project: ProjectMaintenance): ProjectMaintenanceFormValues {
  return {
    projectCode: project.projectCode ?? "",
    projectName: project.projectName ?? "",
    projectBudget: String(project.projectBudget ?? 0),
    address: project.address ?? "",
    description: project.description ?? "",
    status: project.status ?? "Active",
  };
}

export function updateProjectMaintenanceFromForm(project: ProjectMaintenance, values: ProjectMaintenanceFormValues): ProjectMaintenance {
  return {
    ...project,
    projectCode: values.projectCode.trim(),
    projectName: values.projectName.trim(),
    projectBudget: Number(values.projectBudget),
    address: values.address.trim(),
    description: values.description.trim(),
    status: values.status,
  };
}

export function getProjectMaintenanceTableMinWidthClassName(visibleColumnCount: number) {
  if (visibleColumnCount >= 9) return "min-w-[126rem]";
  if (visibleColumnCount >= 8) return "min-w-[112rem]";
  if (visibleColumnCount === 7) return "min-w-[98rem]";
  if (visibleColumnCount === 6) return "min-w-[84rem]";
  if (visibleColumnCount === 5) return "min-w-[70rem]";
  return "min-w-[56rem]";
}
