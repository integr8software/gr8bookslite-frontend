"use client";

import { CheckSquare, SlidersHorizontal, Square } from "lucide-react";
import type {
  OcrFieldRule,
  OcrMaintenanceActionMode,
  OcrMaintenanceFormErrors,
} from "@gr8books/frontend/products/books/types/system-administration/ocr-maintenance/OcrMaintenanceTypes";
import { OcrMaintenanceFieldRuleRow } from "@gr8books/frontend/products/books/ui/system-administration/ocr-maintenance/OcrMaintenanceFieldRuleRow";

export function OcrMaintenanceFieldRulesTable({
  fieldRules,
  defaultConfidenceThreshold,
  errors,
  mode,
  onUpdateRule,
  onToggleAll,
  onApplyDefaultThreshold,
}: {
  fieldRules: OcrFieldRule[];
  defaultConfidenceThreshold?: number;
  errors: OcrMaintenanceFormErrors;
  mode: OcrMaintenanceActionMode;
  onUpdateRule: (ruleId: string, patch: Partial<OcrFieldRule>) => void;
  onToggleAll: (enable: boolean) => void;
  onApplyDefaultThreshold?: () => void;
}) {
  const isReadonly = mode === "view";
  const activeCount = fieldRules.filter((r) => r.extractionEnabled).length;

  return (
    <div className="overflow-hidden rounded-xl border border-darknavy/10 bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-darknavy/10 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-darknavy">Field-Level Extraction Rules</h2>
          <p className="mt-1 text-sm text-darknavy/60">
            Configure which document fields OCR will scan, enforce minimum confidence, and allow form auto-fill.
          </p>
        </div>

        {!isReadonly ? (
          <div className="flex flex-wrap items-center gap-2.5">
            {onApplyDefaultThreshold && typeof defaultConfidenceThreshold === "number" ? (
              <button
                type="button"
                onClick={onApplyDefaultThreshold}
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-darknavy/15 bg-white px-3.5 text-sm font-semibold text-darknavy/75 shadow-sm transition hover:border-skyblue hover:bg-skyblue/5 hover:text-skyblue"
                title={`Reset all field thresholds to match the default (${defaultConfidenceThreshold}%)`}
              >
                <SlidersHorizontal className="h-4 w-4 text-darknavy/50" aria-hidden="true" />
                <span>Sync Default ({defaultConfidenceThreshold}%)</span>
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => onToggleAll(true)}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-darknavy/15 bg-white px-3.5 text-sm font-semibold text-darknavy/75 shadow-sm transition hover:border-skyblue hover:bg-skyblue/5 hover:text-skyblue"
            >
              <CheckSquare className="h-4 w-4 text-skyblue" aria-hidden="true" />
              <span>Enable All</span>
            </button>
            <button
              type="button"
              onClick={() => onToggleAll(false)}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-darknavy/15 bg-white px-3.5 text-sm font-semibold text-darknavy/75 shadow-sm transition hover:bg-darknavy/5 hover:text-darknavy"
            >
              <Square className="h-4 w-4 text-darknavy/40" aria-hidden="true" />
              <span>Disable All</span>
            </button>
          </div>
        ) : null}
      </div>

      {errors.fieldRules && typeof errors.fieldRules === "string" ? (
        <div className="border-b border-coralpink/20 bg-coralpink/5 px-6 py-3 text-sm font-medium text-coralpink">
          {errors.fieldRules}
        </div>
      ) : null}

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-darknavy/10 bg-darknavy/[0.02] text-xs font-bold uppercase tracking-wider text-darknavy/70">
              <th className="px-6 py-3.5">Field</th>
              <th className="w-40 px-4 py-3.5 text-center">
                Extraction ({activeCount}/{fieldRules.length})
              </th>
              <th className="w-32 px-4 py-3.5 text-center">Required</th>
              <th className="w-60 px-4 py-3.5 text-center">Confidence Threshold</th>
              <th className="w-32 px-4 py-3.5 text-center">Auto-fill</th>
            </tr>
          </thead>
          <tbody>
            {fieldRules.map((rule) => (
              <OcrMaintenanceFieldRuleRow
                key={rule.id}
                rule={rule}
                isReadonly={isReadonly}
                onUpdateRule={(patch) => onUpdateRule(rule.id, patch)}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
