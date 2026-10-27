"use client";

import { useState } from "react";
import { Edit3, Printer, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { CountSheetListLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/count-sheet/CountSheetConstants";
import { deleteCountSheet } from "@gr8books/frontend/products/books/services/cash-disbursement/count-sheet/CountSheetApi";
import type { CountSheetRecord } from "@gr8books/frontend/products/books/types/cash-disbursement/count-sheet/CountSheetTypes";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { ModuleActionMenu, type ModuleActionMenuItem } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";
import Link from "next/link";
import { ModuleTableActions } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";

export function CountSheetRecordActions({ record, onPreview, onDeleted }: {
  record: CountSheetRecord;
  onPreview: (record: CountSheetRecord) => void;
  onDeleted: () => void;
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const items: ModuleActionMenuItem[] = [
    { type: "link", icon: Edit3, label: "Edit count sheet", href: `${CountSheetListLink}/edit/${record.id}` },
    { type: "button", icon: Printer, label: "Preview report", onSelect: () => onPreview(record) },
  ];
  if (record.status.toLowerCase() === "draft") {
    items.push({ type: "button", icon: Trash2, label: "Delete Draft", tone: "danger", onSelect: () => setConfirmDelete(true) });
  }

  return (
    <>
      <ModuleTableActions className="!justify-center">
        <Link
          href={`${CountSheetListLink}/view/${record.id}`}
          aria-label={`View count sheet ${record.sheetNo}`}
          className="inline-flex h-8 items-center rounded-md border border-skyblue/25 bg-white px-3 text-sm font-semibold text-skyblue transition hover:bg-skyblue/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/25"
        >
          View
        </Link>
        <ModuleActionMenu items={items} label={`More actions for count sheet ${record.sheetNo}`} className="[&>button]:!h-8 [&>button]:w-9 [&>button]:!border-skyblue/25 [&>button>svg]:!w-5" />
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
