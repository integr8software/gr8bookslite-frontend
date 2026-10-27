"use client";

import type { Row } from "@tanstack/react-table";
import { FileText } from "lucide-react";
import type { OcrModuleConfigRecord } from "@gr8books/frontend/products/books/types/system-administration/ocr-maintenance/OcrMaintenanceTypes";
import { formatDateTime } from "@gr8books/frontend/shared/utils/date.util";
import { calculateFieldConfidenceStats } from "@gr8books/frontend/products/books/data/system-administration/ocr-maintenance/OcrMaintenanceData";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { OcrMaintenanceRecordActions } from "@gr8books/frontend/products/books/ui/system-administration/ocr-maintenance/OcrMaintenanceRecordActions";
import { getColumnMetaClassName } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

export function OcrMaintenanceTableRow({
  row,
  onToggleStatus,
}: {
  row: Row<OcrModuleConfigRecord>;
  onToggleStatus: (record: OcrModuleConfigRecord) => void;
}) {
  const record = row.original;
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
      {row.getVisibleCells().map((cell) => (
        <td
          key={cell.id}
          className={`px-4 py-4 align-middle text-sm text-darknavy ${getColumnMetaClassName(cell.column.columnDef.meta)}`}
        >
          {renderOcrCellContent(
            cell.column.id,
            record,
            activeFieldsCount,
            totalFieldsCount,
            confidenceStats,
            reviewPolicyBadgeStyle,
            onToggleStatus,
          )}
        </td>
      ))}
    </tr>
  );
}

function renderOcrCellContent(
  columnId: string,
  record: OcrModuleConfigRecord,
  activeFieldsCount: number,
  totalFieldsCount: number,
  confidenceStats: ReturnType<typeof calculateFieldConfidenceStats>,
  reviewPolicyBadgeStyle: string,
  onToggleStatus: (record: OcrModuleConfigRecord) => void,
) {
  switch (columnId) {
    case "moduleName":
      return (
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
      );

    case "category":
      return (
        <span className="inline-flex rounded-full bg-skyblue/12 px-2.5 py-1 text-xs font-semibold text-darknavy">
          {record.category}
        </span>
      );

    case "reviewPolicy":
      return (
        <span
          className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${reviewPolicyBadgeStyle}`}
        >
          {record.reviewPolicy}
        </span>
      );

    case "defaultConfidenceThreshold":
      return (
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
      );

    case "configuredFields":
      return (
        <span className="text-sm text-darknavy/80">
          <strong className="font-semibold text-darknavy">{activeFieldsCount}</strong> /{" "}
          {totalFieldsCount} active
        </span>
      );

    case "status":
      return <ModuleStatusBadge status={record.status} />;

    case "updatedAt":
      return (
        <div className="text-xs text-darknavy/70">
          <p className="font-medium text-darknavy/85">{formatDateTime(record.updatedAt)}</p>
          <p className="text-darknavy/50">{record.updatedBy}</p>
        </div>
      );

    case "actions":
      return (
        <OcrMaintenanceRecordActions
          record={record}
          onToggleStatus={onToggleStatus}
        />
      );

    default:
      return null;
  }
}
