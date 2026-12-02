import { z } from "zod";
import type {
  ResponsibilityCenter,
  ResponsibilityCenterClassification,
  ResponsibilityCenterFormValues,
  ResponsibilityCenterImportField,
  ResponsibilityCenterImportRow,
  ResponsibilityCenterImportValues,
  ResponsibilityCenterTypeOption,
} from "@gr8books/frontend/products/books/types/financial-maintenance/responsibility-center/ResponsibilityCenterTypes";
import { isBlankResponsibilityCenterImportRow } from "@gr8books/frontend/products/books/data/financial-maintenance/responsibility-center/ResponsibilityCenterImportData";

const ImportValuesSchema = z.object({
  code: z.string().trim().max(50, "Code must be 50 characters or fewer."),
  name: z.string().trim().min(1, "Name is required.").max(150, "Name must be 150 characters or fewer."),
  classification: z.string().trim().min(1, "Classification is required."),
  type: z.string().trim().min(1, "Type is required."),
  parent: z.string(),
  manager: z.string().trim().max(150, "Manager must be 150 characters or fewer."),
  status: z.enum(["Active", "Inactive"], { message: "Choose Active or Inactive." }),
  description: z.string().trim().max(500, "Description must be 500 characters or fewer."),
});

const key = (value: string) => value.trim().toLowerCase();

export function resolveResponsibilityCenterClassification(value: string, classifications: ResponsibilityCenterClassification[]) {
  return classifications.find((classification) => classification.status === "ACTIVE" &&
    (key(classification.name) === key(value) || key(classification.code) === key(value)));
}

export function resolveResponsibilityCenterType(value: string, classificationId: string, types: ResponsibilityCenterTypeOption[]) {
  return types.find((type) => type.status === "ACTIVE" && type.classificationId === classificationId &&
    (key(type.name) === key(value) || key(type.codePrefix) === key(value)));
}

export function validateResponsibilityCenterImportRows(
  rows: ResponsibilityCenterImportRow[],
  centers: ResponsibilityCenter[],
  classifications: ResponsibilityCenterClassification[],
  types: ResponsibilityCenterTypeOption[],
): ResponsibilityCenterImportRow[] {
  const existingCodes = new Set(centers.map((center) => key(center.code)).filter(Boolean));
  const existingNames = new Set(centers.map((center) => key(center.name)));
  const codes = new Map<string, number>();
  const names = new Map<string, number>();
  rows.forEach(({ values }) => {
    if (key(values.code)) codes.set(key(values.code), (codes.get(key(values.code)) ?? 0) + 1);
    if (key(values.name)) names.set(key(values.name), (names.get(key(values.name)) ?? 0) + 1);
  });

  return rows.map((row, index) => {
    if (isBlankResponsibilityCenterImportRow(row.values)) return { ...row, cellErrors: {}, rowErrors: [] };
    const cellErrors: ResponsibilityCenterImportRow["cellErrors"] = {};
    const parsed = ImportValuesSchema.safeParse(row.values);
    if (!parsed.success) parsed.error.issues.forEach((issue) => {
      const field = issue.path[0] as ResponsibilityCenterImportField;
      cellErrors[field] = [...(cellErrors[field] ?? []), issue.message];
    });
    const { values } = row;
    const classification = resolveResponsibilityCenterClassification(values.classification, classifications);
    const type = classification && resolveResponsibilityCenterType(values.type, classification.id, types);
    if (values.classification.trim() && !classification) cellErrors.classification = ["Choose an active classification."];
    if (values.type.trim() && classification && !type) cellErrors.type = ["Choose an active type in this classification."];
    if (key(values.code) && (existingCodes.has(key(values.code)) || (codes.get(key(values.code)) ?? 0) > 1))
      cellErrors.code = ["Code already exists."];
    if (key(values.name) && (existingNames.has(key(values.name)) || (names.get(key(values.name)) ?? 0) > 1))
      cellErrors.name = ["Name already exists."];
    if (values.parent.trim()) {
      const parent = centers.find((center) => key(center.code) === key(values.parent) || key(center.name) === key(values.parent));
      const priorRow = rows.slice(0, index).find((candidate) => key(candidate.values.code) === key(values.parent) || key(candidate.values.name) === key(values.parent));
      if (!parent && !priorRow) cellErrors.parent = ["Parent must exist or appear in an earlier import row."];
      if (key(values.parent) === key(values.code) || key(values.parent) === key(values.name)) cellErrors.parent = ["A center cannot be its own parent."];
    }
    return { ...row, cellErrors, rowErrors: [] };
  });
}

export function toResponsibilityCenterImportFormValues(
  values: ResponsibilityCenterImportValues,
  classifications: ResponsibilityCenterClassification[],
  types: ResponsibilityCenterTypeOption[],
  centers: ResponsibilityCenter[],
): ResponsibilityCenterFormValues {
  const classification = resolveResponsibilityCenterClassification(values.classification, classifications);
  const type = classification && resolveResponsibilityCenterType(values.type, classification.id, types);
  if (!classification || !type) throw new Error(`Invalid classification or type for ${values.name}.`);
  const parent = values.parent.trim()
    ? centers.find((center) => key(center.code) === key(values.parent) || key(center.name) === key(values.parent))
    : undefined;
  if (values.parent.trim() && !parent) throw new Error(`Parent center ${values.parent} must be imported first.`);
  return {
    code: values.code.trim(),
    name: values.name.trim(),
    classificationId: classification.id,
    typeId: type.id,
    category: type.name as ResponsibilityCenterFormValues["category"],
    financialType: classification.name,
    parentId: parent?.id ?? "",
    manager: values.manager.trim(),
    status: values.status.trim() as ResponsibilityCenterFormValues["status"],
    description: values.description.trim(),
  };
}
