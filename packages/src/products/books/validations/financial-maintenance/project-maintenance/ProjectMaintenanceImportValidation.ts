import { z } from "zod";
import type {
  ProjectMaintenance,
  ProjectMaintenanceFormValues,
} from "@gr8books/frontend/products/books/types/financial-maintenance/project-maintenance/ProjectMaintenanceTypes";
import { validateProjectMaintenanceForm } from "@gr8books/frontend/products/books/validations/financial-maintenance/project-maintenance/ProjectMaintenanceValidation";

const ProjectImportBudgetSchema = z.coerce.number().max(999_999_999_999.99);

export function validateProjectImportRows(rows: ProjectMaintenanceFormValues[], existing: ProjectMaintenance[]) {
  const normalize = (value: string) => value.trim().toLowerCase();
  const names = new Set(existing.map((project) => normalize(project.projectName)));
  const counts = new Map<string, number>();
  rows.forEach((row) => {
    const name = normalize(row.projectName);
    if (name) counts.set(name, (counts.get(name) ?? 0) + 1);
  });
  return rows.map((values) => {
    const errors = validateProjectMaintenanceForm(values);
    const name = normalize(values.projectName);
    if (name && (names.has(name) || (counts.get(name) ?? 0) > 1))
      errors.projectName = "Project name already exists or is repeated in this upload.";
    if (!ProjectImportBudgetSchema.safeParse(values.projectBudget).success)
      errors.projectBudget = "Project budget must be at most 999,999,999,999.99.";
    return errors;
  });
}
