import { z } from "zod";
import type {
  ResponsibilityCenter,
  ResponsibilityCenterClassification,
  ResponsibilityCenterFormValues,
  ResponsibilityCenterImportField,
  ResponsibilityCenterImportRow,
  ResponsibilityCenterImportValues,
  ResponsibilityCenterTypeOption,
} from "@gr8books/frontend/products/books/types/financial-setup/responsibility-centers/ResponsibilityCenterTypes";
import { isBlankResponsibilityCenterImportRow } from "@gr8books/frontend/products/books/data/financial-setup/responsibility-centers/ResponsibilityCenterImportData";
import { normalizeCodeWithHyphens } from "@gr8books/frontend/shared/utils/string.util";
import { getResponsibilityCenterImportTypeError, resolveResponsibilityCenterClassification, resolveResponsibilityCenterType, responsibilityCenterTypeDisplayName } from "@gr8books/frontend/products/books/validations/financial-setup/responsibility-centers/ResponsibilityCenterImportLookup";

const InactiveCenterStatus = "Inactive" as const;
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

const key = (value: string) => value.trim().replace(/\s+/g, " ").toLowerCase();
const codeKey = (value: string) => normalizeCodeWithHyphens(value, { case: "upper" });

export function validateResponsibilityCenterImportRows(
  rows: ResponsibilityCenterImportRow[],
  centers: ResponsibilityCenter[],
  classifications: ResponsibilityCenterClassification[],
  types: ResponsibilityCenterTypeOption[],
): ResponsibilityCenterImportRow[] {
  const existingCodes = new Set(centers.map((center) => codeKey(center.code)).filter(Boolean));
  const existingNames = new Set(centers.map((center) => key(center.name)));
  const codes = new Map<string, number>();
  const names = new Map<string, number>();
  rows.forEach(({ values }) => {
    if (codeKey(values.code)) codes.set(codeKey(values.code), (codes.get(codeKey(values.code)) ?? 0) + 1);
    if (key(values.name)) names.set(key(values.name), (names.get(key(values.name)) ?? 0) + 1);
  });

  const validated = rows.map((row, index) => {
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
    if (values.type.trim() && classification && !type) {
      cellErrors.type = [getResponsibilityCenterImportTypeError(values.type, classification, classifications, types)];
    }
    if (codeKey(values.code) && (existingCodes.has(codeKey(values.code)) || (codes.get(codeKey(values.code)) ?? 0) > 1))
      cellErrors.code = ["Code already exists."];
    if (key(values.name) && (existingNames.has(key(values.name)) || (names.get(key(values.name)) ?? 0) > 1))
      cellErrors.name = ["Name already exists."];
    if (values.parent.trim()) {
      const parent = centers.find((center) => center.id === values.parent.trim() || codeKey(center.code) === codeKey(values.parent) || key(center.name) === key(values.parent));
      const priorRow = rows.slice(0, index).find((candidate) => codeKey(candidate.values.code) === codeKey(values.parent) || key(candidate.values.name) === key(values.parent));
      if (!parent && !priorRow) cellErrors.parent = ["Parent must exist or appear in an earlier import row."];
      if (parent?.status === InactiveCenterStatus || priorRow?.values.status === InactiveCenterStatus) cellErrors.parent = ["Choose an active parent center, as in Add Responsibility Center."];
      if ((values.code.trim() && codeKey(values.parent) === codeKey(values.code)) || key(values.parent) === key(values.name)) cellErrors.parent = ["A center cannot be its own parent."];
    }
    return { ...row, values: {
      ...values,
      classification: classification?.name ?? values.classification,
      type: type ? responsibilityCenterTypeDisplayName(type) : values.type,
    }, cellErrors, rowErrors: Object.entries(cellErrors).flatMap(([field, messages]) =>
      (messages ?? []).map((message) => `${field === "parent" ? "Parent Center" : field.charAt(0).toUpperCase() + field.slice(1)}: ${message}`)) };
  });
  return validated.reduce<ResponsibilityCenterImportRow[]>((result, row, index) => {
    if (!row.values.parent.trim() || row.cellErrors.parent?.length) return [...result, row];
    const priorIndex = rows.slice(0, index).findIndex((candidate) =>
      (candidate.values.code.trim() && codeKey(candidate.values.code) === codeKey(row.values.parent)) ||
      key(candidate.values.name) === key(row.values.parent));
    if (priorIndex < 0 || !result[priorIndex].rowErrors.length) return [...result, row];
    const message = "Parent Center must be a valid earlier import row.";
    return [...result, { ...row, cellErrors: { ...row.cellErrors, parent: [message] }, rowErrors: [...row.rowErrors, message] }];
  }, []);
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
    ? centers.find((center) => center.id === values.parent.trim() || codeKey(center.code) === codeKey(values.parent) || key(center.name) === key(values.parent))
    : undefined;
  if (values.parent.trim() && !parent) throw new Error(`Parent center ${values.parent} must be imported first.`);
  if (parent?.status === InactiveCenterStatus) throw new Error(`Parent center ${values.parent} must be active.`);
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
