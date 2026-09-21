"use client";

import { SlidersHorizontal } from "lucide-react";
import {
  OcrCategories,
  OcrReviewPolicyOptions,
  SupportedOcrModules,
} from "@/app/src/constants/modules/system-administration/ocr-maintenance/OcrMaintenanceConstants";
import type {
  OcrDocumentCategory,
  OcrMaintenanceActionMode,
  OcrMaintenanceFormErrors,
  OcrMaintenanceFormValues,
  OcrReviewPolicy,
} from "@/app/src/types/modules/system-administration/ocr-maintenance/OcrMaintenanceTypes";
import { AppSwitch } from "@/app/src/ui/shared/app/AppSwitch";
import { FormField } from "@/app/src/ui/shared/field-management/ModuleFormField";

export function OcrMaintenanceGeneralForm({
  values,
  errors,
  mode,
  onUpdateField,
  onDefaultConfidenceChange,
  onApplyDefaultToAllFields,
  onModuleChange,
}: {
  values: OcrMaintenanceFormValues;
  errors: OcrMaintenanceFormErrors;
  mode: OcrMaintenanceActionMode;
  onUpdateField: <K extends keyof OcrMaintenanceFormValues>(
    field: K,
    val: OcrMaintenanceFormValues[K],
  ) => void;
  onDefaultConfidenceChange?: (val: number, syncAllFields?: boolean) => void;
  onApplyDefaultToAllFields?: (threshold?: number) => void;
  onModuleChange: (moduleCode: string) => void;
}) {
  const isReadonly = mode === "view";

  return (
    <div className="rounded-xl border border-darknavy/10 bg-white p-6 shadow-sm">
      <div className="border-b border-darknavy/10 pb-4">
        <h2 className="text-base font-semibold text-darknavy">General Configuration</h2>
        <p className="mt-1 text-sm text-darknavy/60">
          Define company-wide document scanning activation, review rules, and baseline confidence.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Target Module */}
        <FormField
          label="Target Module"
          error={errors.moduleCode}
          helper={mode === "edit" ? "Module cannot be changed after creation." : "Accounting transaction module to attach OCR to."}
          required
        >
          <select
            disabled={isReadonly || mode === "edit"}
            value={values.moduleCode}
            onChange={(e) => onModuleChange(e.target.value)}
          >
            {SupportedOcrModules.map((m) => (
              <option key={m.moduleCode} value={m.moduleCode}>
                {m.moduleName} ({m.moduleCode})
              </option>
            ))}
          </select>
        </FormField>

        {/* Document Type */}
        <FormField
          label="Document Type"
          error={errors.documentType}
          helper="The physical or digital counterpart document being scanned."
          required
        >
          <input
            type="text"
            disabled={isReadonly}
            readOnly={isReadonly}
            value={values.documentType}
            onChange={(e) => onUpdateField("documentType", e.target.value)}
            placeholder="e.g. Supplier Invoice / Billing Statement"
          />
        </FormField>

        {/* Category */}
        <FormField
          label="Document Category"
          error={errors.category}
          helper="Functional accounting area for grouping and filters."
          required
        >
          <select
            disabled={isReadonly}
            value={values.category}
            onChange={(e) =>
              onUpdateField("category", e.target.value as OcrDocumentCategory)
            }
          >
            {OcrCategories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </FormField>

        {/* OCR Status (Enabled / Disabled) */}
        <FormField
          label="OCR Scanning Status"
          helper="Master switch for OCR extraction on this document type."
        >
          <AppSwitch
            value={values.ocrEnabled}
            onChange={(val) => onUpdateField("ocrEnabled", val)}
            disabled={isReadonly}
            readOnly={isReadonly}
            trueOption={{ label: "OCR Enabled", value: true }}
            falseOption={{ label: "OCR Disabled", value: false }}
          />
        </FormField>

        {/* Review Policy */}
        <FormField
          label="Review Policy"
          helper="Determines when manual user verification is prompted."
        >
          <select
            disabled={isReadonly}
            value={values.reviewPolicy}
            onChange={(e) =>
              onUpdateField("reviewPolicy", e.target.value as OcrReviewPolicy)
            }
          >
            {OcrReviewPolicyOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </FormField>

        {/* Default Confidence Threshold */}
        <FormField
          label={
            <span className="flex items-center justify-between">
              <span>Default Confidence Threshold</span>
              <span className="font-mono text-sm font-bold text-darknavy">
                {values.defaultConfidenceThreshold}%
              </span>
            </span>
          }
          error={errors.defaultConfidenceThreshold}
          helper="Master baseline percentage for all extracted fields."
        >
          <div className="flex flex-col gap-2">
            <div className="flex h-11 items-center gap-3 rounded-lg border border-darknavy/10 bg-white px-3 shadow-sm">
              <input
                type="range"
                min={50}
                max={100}
                step={1}
                disabled={isReadonly}
                value={values.defaultConfidenceThreshold}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10);
                  if (onDefaultConfidenceChange) {
                    onDefaultConfidenceChange(val, true);
                  } else {
                    onUpdateField("defaultConfidenceThreshold", val);
                  }
                }}
                className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-darknavy/15 accent-skyblue disabled:opacity-50"
              />
              <input
                type="number"
                min={50}
                max={100}
                disabled={isReadonly}
                value={values.defaultConfidenceThreshold}
                onChange={(e) => {
                  const val = Math.min(100, Math.max(50, parseInt(e.target.value, 10) || 50));
                  if (onDefaultConfidenceChange) {
                    onDefaultConfidenceChange(val, true);
                  } else {
                    onUpdateField("defaultConfidenceThreshold", val);
                  }
                }}
                className="h-8 w-16 rounded border border-darknavy/15 px-1 text-center font-mono text-sm font-semibold text-darknavy focus:border-skyblue focus:outline-none disabled:bg-darknavy/5"
              />
            </div>
            {!isReadonly ? (
              <div className="flex items-center justify-between pt-0.5">
                <span className="text-xs text-darknavy/50">
                  Moving slider syncs all fields below
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onApplyDefaultToAllFields?.(values.defaultConfidenceThreshold)
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-skyblue transition hover:underline"
                  title="Re-apply this default percentage to all field rules below"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Apply to All Fields</span>
                </button>
              </div>
            ) : null}
          </div>
        </FormField>

        {/* Extract Line Items */}
        <FormField
          label="Line Items / Table Extraction"
          helper="Extract tabular items from invoice and receipt bodies."
        >
          <AppSwitch
            value={values.extractLineItems}
            onChange={(val) => onUpdateField("extractLineItems", val)}
            disabled={isReadonly}
            readOnly={isReadonly}
            trueOption={{ label: "Extract Line Items", value: true }}
            falseOption={{ label: "Header Fields Only", value: false }}
          />
        </FormField>

        {/* Configuration Status */}
        <FormField
          label="Configuration Status"
          error={errors.status}
          helper="Inactive pauses scanning without deleting the configuration."
          required
        >
          <AppSwitch
            value={values.status}
            onChange={(val) =>
              onUpdateField("status", val as "Active" | "Inactive")
            }
            disabled={isReadonly}
            readOnly={isReadonly}
            trueOption={{ label: "Active (Available for Scanning)", value: "Active" }}
            falseOption={{ label: "Inactive (Paused)", value: "Inactive" }}
          />
        </FormField>
      </div>
    </div>
  );
}
