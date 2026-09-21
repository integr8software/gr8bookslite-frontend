"use client";

import { FileText } from "lucide-react";
import type { OcrModuleConfigRecord } from "@/app/src/types/modules/system-administration/ocr-maintenance/OcrMaintenanceTypes";
import { formatDateTime } from "@/app/src/utils/date.util";
import { calculateFieldConfidenceStats } from "@/app/src/data/modules/system-administration/ocr-maintenance/OcrMaintenanceData";
import { ModuleStatusBadge } from "@/app/src/ui/shared/module/ModuleStatusBadge";
import { OcrMaintenanceRecordActions } from "@/app/src/ui/modules/system-administration/ocr-maintenance/OcrMaintenanceRecordActions";

export function OcrMaintenanceTableRow({
  record,
  onToggleStatus,
}: {
  record: OcrModuleConfigRecord;
  onToggleStatus: (record: OcrModuleConfigRecord) => void;
}) {
  const activeFieldsCount = record.fieldRules.filter((f) => f.extractionEnabled).length;
  const totalFieldsCount = record.fieldRules.length;
  const confidenceStats = calculateFieldConfidenceStats(
    record.fieldRules,
    record.defaultConfidenceThreshold,
  );

  const reviewPolicyBadgeStyle =
    record.reviewPolicy === "Always Require Review"
      ? "bg-amber-50 text-amber-700 border-amber-200"
      : record.reviewPolicy === "Review Low-Confidence Fields"
        ? "bg-sky-50 text-sky-700 border-sky-200"
        : "bg-slate-50 text-slate-700 border-slate-200";

  return (
    <tr className="border-b border-darknavy/10 text-sm text-darknavy transition hover:bg-darknavy/[0.02]">
      {/* Module & Document */}
      <td className="px-5 py-4 align-middle">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-darknavy/10 bg-darknavy/5 text-darknavy/70">
            <FileText className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate text-sm font-semibold text-darknavy">
                {record.moduleName}
              </span>
              <span className="shrink-0 rounded bg-darknavy/10 px-1.5 py-0.5 font-mono text-[11px] font-bold text-darknavy/75">
                {record.moduleCode}
              </span>
            </div>
            <p className="truncate text-xs text-darknavy/65">{record.documentType}</p>
          </div>
        </div>
      </td>

      {/* Category */}
      <td className="px-4 py-4 align-middle">
        <span className="inline-flex rounded-full bg-skyblue/12 px-2.5 py-1 text-xs font-semibold text-darknavy">
          {record.category}
        </span>
      </td>

      {/* OCR Status */}
      <td className="px-4 py-4 align-middle text-center">
        {record.ocrEnabled ? (
          <span className="inline-flex rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
            Enabled
          </span>
        ) : (
          <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600">
            Disabled
          </span>
        )}
      </td>

      {/* Review Policy */}
      <td className="px-4 py-4 align-middle">
        <span
          className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${reviewPolicyBadgeStyle}`}
        >
          {record.reviewPolicy}
        </span>
      </td>

      {/* Confidence Threshold (Average of Active Fields) */}
      <td className="px-4 py-4 align-middle text-center">
        <div className="flex items-center justify-center gap-2.5">
          <div className="h-2 w-20 overflow-hidden rounded-full bg-darknavy/10">
            <div
              className={`h-full rounded-full transition-all ${
                confidenceStats.average >= 90
                  ? "bg-emerald-500"
                  : confidenceStats.average >= 80
                    ? "bg-skyblue"
                    : "bg-amber-500"
              }`}
              style={{ width: `${confidenceStats.average}%` }}
            />
          </div>
          <span className="text-sm font-semibold text-darknavy">
            {confidenceStats.average}%
          </span>
        </div>
      </td>

      {/* Configured Fields */}
      <td className="px-4 py-4 align-middle text-center">
        <span className="text-sm text-darknavy/80">
          <strong className="font-semibold text-darknavy">{activeFieldsCount}</strong> /{" "}
          {totalFieldsCount} active
        </span>
      </td>

      {/* Status */}
      <td className="px-4 py-4 align-middle text-center">
        <ModuleStatusBadge status={record.status} />
      </td>

      {/* Last Updated */}
      <td className="px-4 py-4 align-middle text-xs text-darknavy/70">
        <p className="font-medium text-darknavy/85">{formatDateTime(record.updatedAt)}</p>
        <p className="text-darknavy/50">{record.updatedBy}</p>
      </td>

      {/* Actions */}
      <td className="px-4 py-4 align-middle text-center">
        <OcrMaintenanceRecordActions
          record={record}
          onToggleStatus={onToggleStatus}
        />
      </td>
    </tr>
  );
}
