import { z } from "zod";
import {
  ProjectMaintenanceStatusOptions,
} from "@gr8books/frontend/products/books/constants/financial-setup/project-maintenance/ProjectMaintenanceConstants";
import type {
  ProjectMaintenanceFormErrors,
  ProjectMaintenanceFormValues,
} from "@gr8books/frontend/products/books/types/financial-setup/project-maintenance/ProjectMaintenanceTypes";

const ProjectMaintenanceFormSchema = z.object({
  projectCode: z.string().trim().max(80, "Project code must be 80 characters or fewer."),
  projectName: z.string().trim().min(1, "Enter a project name.").max(150, "Project name must be 150 characters or fewer."),
  projectBudget: z
    .string()
    .trim()
    .refine((value) => value === "" || (Number.isFinite(Number(value)) && Number(value) >= 0), "Enter a valid non-negative project budget.")
    .refine((value) => value === "" || /^\d+(\.\d{1,2})?$/.test(value), "Project budget can have up to 2 decimal places."),
  address: z.string().trim().max(500, "Address must be 500 characters or fewer."),
  projectManager: z.string().trim().max(150, "Project manager must be 150 characters or fewer."),
  description: z.string().trim().max(500, "Description must be 500 characters or fewer."),
  status: z.enum(ProjectMaintenanceStatusOptions, {
    message: "Select a status.",
  }),
});

export function validateProjectMaintenanceForm(values: ProjectMaintenanceFormValues): ProjectMaintenanceFormErrors {
  const errors: ProjectMaintenanceFormErrors = {};
  const result = ProjectMaintenanceFormSchema.safeParse(values);

  if (result.success) {
    return errors;
  }

  for (const issue of result.error.issues) {
    const field = issue.path[0] as keyof ProjectMaintenanceFormValues | undefined;
    if (field && !errors[field]) {
      errors[field] = issue.message;
    }
  }

  return errors;
}
