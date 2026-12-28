import { z } from "zod";
import { ProjectMaintenanceStatusOptions } from "@gr8books/frontend/products/books/constants/financial-setup/project-maintenance/ProjectMaintenanceConstants";
import { ProjectTemplateBudgetMaximum } from "@gr8books/frontend/products/books/constants/financial-setup/project-maintenance/ProjectTemplateConstants";
import type {
  ProjectTemplate,
  ProjectTemplateFormErrors,
  ProjectTemplateFormValues,
} from "@gr8books/frontend/products/books/types/financial-setup/project-maintenance/ProjectTemplateTypes";

const ProjectTemplateFormSchema = z.object({
  templateName: z.string().trim().min(1, "Enter a template name.").max(150, "Template name must be 150 characters or fewer."),
  projectName: z.string().trim().max(150, "Project name must be 150 characters or fewer."),
  projectBudget: z
    .string()
    .trim()
    .refine((value) => value === "" || /^\d+(\.\d{1,2})?$/.test(value), "Enter a non-negative budget with up to 2 decimal places.")
    .refine((value) => !(Number(value) > ProjectTemplateBudgetMaximum), "Project budget must be at most 999,999,999,999.99."),
  address: z.string().trim().max(500, "Address must be 500 characters or fewer."),
  description: z.string().trim().max(500, "Description must be 500 characters or fewer."),
  status: z.enum(ProjectMaintenanceStatusOptions, { message: "Select Active or Inactive." }),
});

const normalizeName = (value: string) => value.trim().toLowerCase();

export function validateProjectTemplateForm(
  values: ProjectTemplateFormValues,
  existing: ProjectTemplate[] = [],
  currentId?: string,
): ProjectTemplateFormErrors {
  const errors: ProjectTemplateFormErrors = {};
  const result = ProjectTemplateFormSchema.safeParse(values);

  for (const issue of result.error?.issues ?? []) {
    const field = issue.path[0] as keyof ProjectTemplateFormValues;
    errors[field] ??= issue.message;
  }

  const name = normalizeName(values.templateName);
  if (name && existing.some((template) => template.id !== currentId && normalizeName(template.templateName) === name)) {
    errors.templateName = "A project template with this name already exists.";
  }

  return errors;
}

export function validateProjectTemplateImportRows(rows: ProjectTemplateFormValues[], existing: ProjectTemplate[]): ProjectTemplateFormErrors[] {
  const counts = new Map<string, number>();
  rows.forEach((row) => {
    const name = normalizeName(row.templateName);
    if (name) counts.set(name, (counts.get(name) ?? 0) + 1);
  });

  return rows.map((row) => {
    const errors = validateProjectTemplateForm(row, existing);
    if ((counts.get(normalizeName(row.templateName)) ?? 0) > 1) errors.templateName = "Template name is repeated in this upload.";
    return errors;
  });
}
