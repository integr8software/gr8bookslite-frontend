"use client";

import { useState } from "react";
import { Edit3, Eye, Printer, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { PettyCashCountSheetListLink } from "@/app/src/constants/modules/cash-disbursement/count-sheet/PettyCashCountSheetConstants";
import { deletePettyCashCountSheet } from "@/app/src/services/modules/cash-disbursement/count-sheet/PettyCashCountSheetApi";
import type { PettyCashCountSheetRecord } from "@/app/src/types/modules/cash-disbursement/count-sheet/PettyCashCountSheetTypes";
import { AppDialog } from "@/app/src/ui/shared/app/AppDialog";
import { ModuleActionMenu, type ModuleActionMenuItem } from "@/app/src/ui/shared/module/actions/ModuleActionMenu";
import { ModuleTableActionLink, ModuleTableActions } from "@/app/src/ui/shared/module/module-table/ModuleTableActions";

export function CountSheetRecordActions({ record, onPreview, onDeleted }: {
  record: PettyCashCountSheetRecord;
  onPreview: (record: PettyCashCountSheetRecord) => void;
  onDeleted: () => void;
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const items: ModuleActionMenuItem[] = [
    { type: "button", icon: Printer, label: "Preview report", onSelect: () => onPreview(record) },
  ];
  if (record.status.toLowerCase() === "draft") {
    items.push({ type: "button", icon: Trash2, label: "Delete Draft", tone: "danger", onSelect: () => setConfirmDelete(true) });
  }

  return (
    <>
      <ModuleTableActions className="!justify-center">
        <ModuleTableActionLink href={`${PettyCashCountSheetListLink}/view/${record.id}`} icon={Eye} label={`View count sheet ${record.sheetNo}`} title="View" variant="view" />
        <ModuleTableActionLink href={`${PettyCashCountSheetListLink}/edit/${record.id}`} icon={Edit3} label={`Edit count sheet ${record.sheetNo}`} title="Edit" variant="edit" />
        <ModuleActionMenu items={items} label={`More actions for count sheet ${record.sheetNo}`} className="[&>button]:h-9 [&>button]:w-9" />
      </ModuleTableActions>
      {confirmDelete ? (
        <AppDialog
          isOpen
          title="Delete Count Sheet Draft?"
          description={`Delete ${record.sheetNo}?`}
          confirmLabel="Delete Draft"
          tone="danger"
          onCancel={() => setConfirmDelete(false)}
          onConfirm={async () => {
            try {
              await deletePettyCashCountSheet(record.id);
              toast.success("Count sheet draft deleted.");
              setConfirmDelete(false);
              onDeleted();
            } catch (cause) {
              toast.error(cause instanceof Error ? cause.message : "Could not delete the count sheet.");
            }
          }}
        />
      ) : null}
    </>
  );
}
