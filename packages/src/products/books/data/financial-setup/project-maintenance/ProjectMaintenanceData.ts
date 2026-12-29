import type { ProjectMaintenance, ProjectMaintenanceFormValues } from "@gr8books/frontend/products/books/types/financial-setup/project-maintenance/ProjectMaintenanceTypes";

export const ProjectMaintenanceInitialFormValues: ProjectMaintenanceFormValues = {
  projectCode: "",
  projectName: "",
  projectBudget: "",
  address: "",
  projectManager: "",
  description: "",
  status: "Active",
};

export function createProjectMaintenanceFormValues(project: ProjectMaintenance): ProjectMaintenanceFormValues {
  return {
    projectCode: project.projectCode ?? "",
    projectName: project.projectName ?? "",
    projectBudget: String(project.projectBudget ?? 0),
    address: project.address ?? "",
    projectManager: project.projectManager ?? "",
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
    projectManager: values.projectManager.trim(),
    description: values.description.trim(),
    status: values.status,
  };
}

