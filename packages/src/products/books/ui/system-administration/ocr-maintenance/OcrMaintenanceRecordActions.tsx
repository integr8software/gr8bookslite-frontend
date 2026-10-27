"use client";

import { Edit3, Eye, ToggleLeft, ToggleRight } from "lucide-react";
import { OcrMaintenanceHref } from "@gr8books/frontend/products/books/constants/system-administration/ocr-maintenance/OcrMaintenanceConstants";
import type { OcrModuleConfigRecord } from "@gr8books/frontend/products/books/types/system-administration/ocr-maintenance/OcrMaintenanceTypes";
import { ModuleActionMenu } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";

export function OcrMaintenanceRecordActions({
  record,
  onToggleStatus,
}: {
  record: OcrModuleConfigRecord;
  onToggleStatus: (record: OcrModuleConfigRecord) => void;
}) {
  const isStatusActive = record.status === "Active";
  const ToggleIcon = isStatusActive ? ToggleRight : ToggleLeft;

  return (
    <ModuleActionMenu
      className="!justify-center"
      label={`Actions for ${record.moduleName}`}
      items={[
        {
          href: `${OcrMaintenanceHref}/view/${record.id}`,
          icon: Eye,
          label: "View",
          type: "link",
        },
        {
          href: `${OcrMaintenanceHref}/edit/${record.id}`,
          icon: Edit3,
          label: "Edit",
          type: "link",
        },
        {
          icon: ToggleIcon,
          label: isStatusActive ? "Deactivate" : "Activate",
          onSelect: () => onToggleStatus(record),
          tone: isStatusActive ? "danger" : "default",
          type: "button",
        },
      ]}
    />
  );
}
