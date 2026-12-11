"use client";

import { useState } from "react";
import { Edit3, Printer, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { PcfRfCountSheetHref } from "@gr8books/frontend/products/books/constants/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetConstants";
import { isPcfRfCountSheetEditable } from "@gr8books/frontend/products/books/data/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetData";
import { deletePcfRfCountSheet } from "@gr8books/frontend/products/books/services/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetApi";
import type { PcfRfCountSheetRecord } from "@gr8books/frontend/products/books/types/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetTypes";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { ModuleActionMenu, type ModuleActionMenuItem } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";
import Link from "next/link";
import { ModuleTableActions } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

export function PcfRfCountSheetRecordActions({ record, onPreview, onDeleted }: {
  record: PcfRfCountSheetRecord;
  onPreview: (record: PcfRfCountSheetRecord) => void;
  onDeleted: () => void;
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  // Only Draft and Disapproved sheets can be edited; only Drafts can be deleted. Other actions are on the view page.
  const items: ModuleActionMenuItem[] = [
    ...(isPcfRfCountSheetEditable(record.status)
      ? [{ type: "link" as const, icon: Edit3, label: "Edit", href: `${PcfRfCountSheetHref}/edit/${record.id}` }]
      : []),
    { type: "button", icon: Printer, label: "Preview report", onSelect: () => onPreview(record) },
  ];
  if (record.status === "DRAFT") {
    items.push({ type: "button", icon: Trash2, label: "Delete Draft", tone: "danger", onSelect: () => setConfirmDelete(true) });
  }

  return (
    <>
      <ModuleTableActions className="!justify-center">
        <Link
          href={`${PcfRfCountSheetHref}/view/${record.id}`}
          aria-label={`View PCF/RF Count Sheet ${record.sheetNo}`}
          className="inline-flex h-8 items-center rounded-md border border-skyblue/25 bg-white px-3 text-sm font-semibold text-skyblue transition hover:bg-skyblue/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/25"
        >
          View
        </Link>
        <ModuleActionMenu items={items} label={`More actions for PCF/RF Count Sheet ${record.sheetNo}`} className="[&>button]:!h-8 [&>button]:w-9 [&>button]:!border-skyblue/25 [&>button>svg]:!w-5" />
      </ModuleTableActions>
      {confirmDelete ? (
        <AppDialog
          isOpen
          title="Delete PCF/RF Count Sheet Draft?"
          description={`Delete ${record.sheetNo}?`}
          confirmLabel="Delete Draft"
          tone="danger"
          onCancel={() => setConfirmDelete(false)}
          onConfirm={async () => {
            try {
              await deletePcfRfCountSheet(record.id);
              toast.success("PCF/RF Count Sheet draft deleted.");
              setConfirmDelete(false);
              onDeleted();
            } catch (cause) {
              toast.error(getApiErrorMessage(cause, "Could not delete the PCF/RF Count Sheet."));
            }
          }}
        />
      ) : null}
    </>
  );
}
