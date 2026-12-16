import type { ReactNode } from "react";
import { CircleHelp } from "lucide-react";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { ModuleTooltip } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleTooltip";
import { UploadedRecordPageSize } from "@gr8books/frontend/products/books/constants/accounting-setup/AccountingSetupConstants";
import type { AccountingSetupWizard } from "@gr8books/frontend/products/books/hooks/accounting-setup/useAccountingSetupWizard";

/** The wizard's (?) help: an icon button with a named label that shows the details on hover or keyboard focus. */
export function SetupHelp({ title, children }: { title: string; children: ReactNode }) {
  return (
    <ModuleTooltip title={title} description={children} align="start">
      <button type="button" aria-label={`Help: ${title}`} className="inline-flex size-7 shrink-0 items-center justify-center text-black/50 hover:text-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-skyblue">
        <CircleHelp aria-hidden className="size-4" />
      </button>
    </ModuleTooltip>
  );
}

/** Before a long or multi-sheet list is read: says what is read and how, so nothing is cut off without the user knowing. */
export function SetupRecordUploadDialog({ wizard }: { wizard: AccountingSetupWizard }) {
  const pending = wizard.pendingRecordUpload;
  const rowCount = pending?.sheet.rows.length ?? 0;
  const parts = Math.ceil(rowCount / UploadedRecordPageSize);
  return (
    <AppDialog
      isOpen={pending !== null}
      title="Read this list?"
      description={
        pending ? (
          <span className="grid gap-1">
            <span>
              Only the first sheet, &quot;{pending.sheet.name}&quot;, is read{pending.sheetCount > 1 ? `; the other ${pending.sheetCount - 1} sheet(s) are not` : ""}.
            </span>
            <span>
              It has {rowCount} row(s), read in {parts} part(s) of {UploadedRecordPageSize}. If a part cannot be read, you are told how many rows were read.
            </span>
          </span>
        ) : (
          ""
        )
      }
      confirmLabel="Read the list"
      onCancel={wizard.cancelRecordUpload}
      onConfirm={wizard.confirmRecordUpload}
    />
  );
}
