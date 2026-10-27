"use client";

import { Plus, ScanLine } from "lucide-react";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

export function OcrMaintenanceHeader({
  onAdd,
  companyName,
}: {
  onAdd: () => void;
  companyName?: string;
}) {
  return (
    <ModuleHeader
      variant="panel"
      title="OCR Maintenance"
      titleAs="h1"
      eyebrow={
        <span className="flex items-center gap-1.5 font-medium text-darknavy/60">
          <ScanLine className="h-3.5 w-3.5" aria-hidden="true" />
          System Administration {companyName ? `• ${companyName}` : ""}
        </span>
      }
      description="Configure company-wide OCR extraction, confidence thresholds, and document review rules."
      actions={
        <button
          type="button"
          onClick={onAdd}
          className={joinClasses(
            moduleHeaderActionClassNames.primary,
            "text-xs shadow-sm",
          )}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add OCR Configuration</span>
        </button>
      }
    />
  );
}
