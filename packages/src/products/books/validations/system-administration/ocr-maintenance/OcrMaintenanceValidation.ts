import { z } from "zod";
import type {
  OcrMaintenanceFormErrors,
  OcrMaintenanceFormValues,
  OcrModuleConfigRecord,
} from "@gr8books/frontend/products/books/types/system-administration/ocr-maintenance/OcrMaintenanceTypes";

export const OcrFieldRuleSchema = z.object({
  id: z.string(),
  fieldKey: z.string().min(1, "Field key is required"),
  label: z.string().min(1, "Field label is required"),
  dataType: z.enum(["text", "currency", "date", "tin", "number", "table"]),
  extractionEnabled: z.boolean(),
  required: z.boolean(),
  confidenceThreshold: z
    .number()
    .min(50, "Confidence threshold must be at least 50%")
    .max(100, "Confidence threshold cannot exceed 100%"),
  autoFill: z.boolean(),
  alwaysReview: z.boolean().optional(),
});

export const OcrMaintenanceFormSchema = z
  .object({
    moduleCode: z.string().min(1, "Please select a target module"),
    moduleName: z.string().min(1, "Module name is required"),
    documentType: z.string().trim().min(1, "Document type is required"),
    category: z.enum([
      "Accounts Payable",
      "Inventory",
      "Cash Management",
      "Purchasing",
      "Sales",
    ]),
    ocrEnabled: z.boolean(),
    reviewPolicy: z.enum([
      "Always Require Review",
      "Review Low-Confidence Fields",
      "Standard Review",
    ]),
    defaultConfidenceThreshold: z
      .number()
      .min(50, "Default confidence must be at least 50%")
      .max(100, "Default confidence cannot exceed 100%"),
    extractLineItems: z.boolean(),
    status: z.enum(["Active", "Inactive"]),
    fieldRules: z.array(OcrFieldRuleSchema),
  })
  .superRefine((data, ctx) => {
    if (data.ocrEnabled) {
      const hasActiveField = data.fieldRules.some((rule) => rule.extractionEnabled);
      if (!hasActiveField) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["fieldRules"],
          message: "At least one field must be enabled for extraction when OCR is enabled.",
        });
      }
    }
  });

export function validateOcrMaintenanceForm(
  values: OcrMaintenanceFormValues,
  existingRecords: OcrModuleConfigRecord[] = [],
  currentRecordId?: string,
): { isValid: boolean; errors: OcrMaintenanceFormErrors } {
  const result = OcrMaintenanceFormSchema.safeParse(values);
  const errors: OcrMaintenanceFormErrors = {};

  if (!result.success) {
    for (const issue of result.error.issues) {
      const field = issue.path[0];
      if (typeof field === "string" && !errors[field as keyof OcrMaintenanceFormValues]) {
        (errors as Record<string, string>)[field] = issue.message;
      }
    }
  }

  // Check duplicate configuration for same module
  const isDuplicate = existingRecords.some(
    (rec) =>
      rec.id !== currentRecordId &&
      rec.moduleCode.toUpperCase() === values.moduleCode.toUpperCase(),
  );

  if (isDuplicate) {
    errors.moduleCode = `Configuration for module '${values.moduleName}' already exists for this company.`;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
