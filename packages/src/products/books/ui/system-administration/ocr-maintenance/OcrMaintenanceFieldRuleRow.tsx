"use client";

import type { OcrFieldRule } from "@gr8books/frontend/products/books/types/system-administration/ocr-maintenance/OcrMaintenanceTypes";

export function OcrMaintenanceFieldRuleRow({
  rule,
  isReadonly,
  onUpdateRule,
}: {
  rule: OcrFieldRule;
  isReadonly: boolean;
  onUpdateRule: (patch: Partial<OcrFieldRule>) => void;
}) {
  return (
    <tr
      className={`border-b border-darknavy/5 text-sm transition ${
        rule.extractionEnabled ? "hover:bg-darknavy/[0.02]" : "bg-darknavy/[0.015] opacity-60"
      }`}
    >
      {/* Field Label & Identifier */}
      <td className="px-6 py-4 align-middle">
        <div className="flex flex-col">
          <span className="text-sm font-semibold text-darknavy">{rule.label}</span>
          <div className="mt-1 flex items-center gap-2 text-xs text-darknavy/55">
            <span className="font-mono font-medium">{rule.fieldKey}</span>
            <span>•</span>
            <span className="rounded bg-darknavy/5 px-1.5 py-0.5 font-medium capitalize text-darknavy/75">
              {rule.dataType}
            </span>
          </div>
        </div>
      </td>

      {/* Extraction Enabled */}
      <td className="px-4 py-4 text-center align-middle">
        <input
          type="checkbox"
          disabled={isReadonly}
          checked={rule.extractionEnabled}
          onChange={(e) => onUpdateRule({ extractionEnabled: e.target.checked })}
          className="h-5 w-5 cursor-pointer rounded border-darknavy/20 text-skyblue focus:ring-2 focus:ring-skyblue/20 disabled:cursor-not-allowed"
          aria-label={`Enable OCR extraction for ${rule.label}`}
        />
      </td>

      {/* Required */}
      <td className="px-4 py-4 text-center align-middle">
        <input
          type="checkbox"
          disabled={isReadonly || !rule.extractionEnabled}
          checked={rule.required}
          onChange={(e) => onUpdateRule({ required: e.target.checked })}
          className="h-5 w-5 cursor-pointer rounded border-darknavy/20 text-skyblue focus:ring-2 focus:ring-skyblue/20 disabled:cursor-not-allowed disabled:opacity-40"
          aria-label={`Mark ${rule.label} as required`}
        />
      </td>

      {/* Confidence Threshold */}
      <td className="px-4 py-4 align-middle">
        <div className="flex items-center justify-center gap-3">
          <input
            type="range"
            min={50}
            max={100}
            step={1}
            disabled={isReadonly || !rule.extractionEnabled}
            value={rule.confidenceThreshold}
            onChange={(e) =>
              onUpdateRule({ confidenceThreshold: parseInt(e.target.value, 10) })
            }
            className="h-2 w-32 cursor-pointer appearance-none rounded-lg bg-darknavy/15 accent-skyblue disabled:opacity-40"
          />
          <span className="w-12 text-right font-mono text-sm font-bold text-darknavy">
            {rule.confidenceThreshold}%
          </span>
        </div>
      </td>

      {/* Auto-fill */}
      <td className="px-4 py-4 text-center align-middle">
        <input
          type="checkbox"
          disabled={isReadonly || !rule.extractionEnabled}
          checked={rule.autoFill}
          onChange={(e) => onUpdateRule({ autoFill: e.target.checked })}
          className="h-5 w-5 cursor-pointer rounded border-darknavy/20 text-skyblue focus:ring-2 focus:ring-skyblue/20 disabled:cursor-not-allowed disabled:opacity-40"
          aria-label={`Enable auto-fill for ${rule.label}`}
        />
      </td>
    </tr>
  );
}
