"use client";

import { useState } from "react";
import { Edit3, Eye, Printer, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { CountSheetListLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/count-sheet/CountSheetConstants";
import { deleteCountSheet } from "@gr8books/frontend/products/books/services/cash-disbursement/count-sheet/CountSheetApi";
import type { CountSheetRecord } from "@gr8books/frontend/products/books/types/cash-disbursement/count-sheet/CountSheetTypes";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { ModuleActionMenu, type ModuleActionMenuItem } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";
import { ModuleTableActionLink, ModuleTableActions } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";

export function CountSheetRecordActions({ record, onPreview, onDeleted }: {
  record: CountSheetRecord;
  onPreview: (record: CountSheetRecord) => void;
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
        <ModuleTableActionLink href={`${CountSheetListLink}/view/${record.id}`} icon={Eye} label={`View count sheet ${record.sheetNo}`} title="View" variant="view" />
        <ModuleTableActionLink href={`${CountSheetListLink}/edit/${record.id}`} icon={Edit3} label={`Edit count sheet ${record.sheetNo}`} title="Edit" variant="edit" />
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
              await deleteCountSheet(record.id);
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
