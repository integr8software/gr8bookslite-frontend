"use client";

import Link from "next/link";
import { Edit3, Loader2, Save } from "lucide-react";
import { OcrMaintenanceHref } from "@gr8books/frontend/products/books/constants/system-administration/ocr-maintenance/OcrMaintenanceConstants";
import { useOcrMaintenanceFormPage } from "@gr8books/frontend/products/books/hooks/system-administration/ocr-maintenance/useOcrMaintenanceFormPage";
import type { OcrMaintenanceActionMode } from "@gr8books/frontend/products/books/types/system-administration/ocr-maintenance/OcrMaintenanceTypes";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { OcrMaintenanceGeneralForm } from "@gr8books/frontend/products/books/ui/system-administration/ocr-maintenance/OcrMaintenanceGeneralForm";
import { OcrMaintenanceFieldRulesTable } from "@gr8books/frontend/products/books/ui/system-administration/ocr-maintenance/OcrMaintenanceFieldRulesTable";
import { OcrMaintenanceNotFound } from "@gr8books/frontend/products/books/ui/system-administration/ocr-maintenance/OcrMaintenanceNotFound";

export function OcrMaintenanceFormPage({
  mode,
  recordId,
}: {
  mode: OcrMaintenanceActionMode;
  recordId?: string;
}) {
  const form = useOcrMaintenanceFormPage({ mode, recordId });

  if (form.isMissing) {
    return <OcrMaintenanceNotFound />;
  }

  const pageTitle =
    mode === "add"
      ? "Add OCR Configuration"
      : mode === "edit"
        ? `Edit OCR Configuration: ${form.values.moduleName}`
        : `View OCR Configuration: ${form.values.moduleName}`;

  const pageDescription =
    mode === "add"
      ? "Configure OCR extraction settings and field confidence thresholds for a new document type."
      : mode === "edit"
        ? `Update OCR extraction settings for ${form.values.documentType} across this company.`
        : `Viewing active OCR policies for ${form.values.documentType}.`;

  return (
    <form onSubmit={form.handleSubmit} className="grid gap-6">
      <ModuleHeader
        variant="panel"
        title={pageTitle}
        titleAs="h1"
        description={pageDescription}
        actions={
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={form.handleCancel}
              className={moduleHeaderActionClassNames.secondary}
            >
              {mode === "view" ? "Back" : "Cancel"}
            </button>

            {mode === "view" ? (
              <Link
                href={`${OcrMaintenanceHref}/edit/${recordId}`}
                className={moduleHeaderActionClassNames.primary}
              >
                <Edit3 className="h-4 w-4" aria-hidden="true" />
                <span>Edit Configuration</span>
              </Link>
            ) : (
              <button
                type="submit"
                disabled={form.isSubmitting}
                className={joinClasses(
                  moduleHeaderActionClassNames.primary,
                  "disabled:cursor-not-allowed disabled:opacity-50",
                )}
              >
                {form.isSubmitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Save className="h-4 w-4" aria-hidden="true" />
                )}
                <span>
                  {mode === "add"
                    ? form.isSubmitting
                      ? "Creating..."
                      : "Create Configuration"
                    : form.isSubmitting
                      ? "Saving..."
                      : "Save Changes"}
                </span>
              </button>
            )}
          </div>
        }
      />

      {form.errors.general ? (
        <div className="rounded-xl border border-coralpink/20 bg-coralpink/5 p-4 text-sm font-medium text-coralpink">
          {form.errors.general}
        </div>
      ) : null}

      <OcrMaintenanceGeneralForm
        values={form.values}
        errors={form.errors}
        mode={mode}
        onUpdateField={form.updateField}
        onDefaultConfidenceChange={form.handleDefaultConfidenceChange}
        onApplyDefaultToAllFields={form.applyDefaultThresholdToAllFields}
        onModuleChange={form.handleModuleChange}
      />

      <OcrMaintenanceFieldRulesTable
        fieldRules={form.values.fieldRules}
        defaultConfidenceThreshold={form.values.defaultConfidenceThreshold}
        errors={form.errors}
        mode={mode}
        onUpdateRule={form.updateFieldRule}
        onToggleAll={form.toggleAllFieldExtraction}
        onApplyDefaultThreshold={form.applyDefaultThresholdToAllFields}
      />
    </form>
  );
}
