import { useMemo, useState } from "react";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { usePartiesStore } from "@gr8books/frontend/products/books/hooks/parties/useParties";
import { AccountingSetupCardClassName } from "@gr8books/frontend/products/books/constants/accounting-setup/AccountingSetupConstants";
import toast from "react-hot-toast";
import { clearPartyTins, isMalformedTin, isPlaceholderTin, toPartyImportRows, withSplitPartyAddresses } from "@gr8books/frontend/products/books/data/accounting-setup/AccountingSetupWorkbookData";
import { resolvePartyAddresses } from "@gr8books/frontend/products/books/services/accounting-setup/AccountingSetupApi";
import type { AccountingSetupWizard } from "@gr8books/frontend/products/books/hooks/accounting-setup/useAccountingSetupWizard";
import { PartiesImportDialog } from "@gr8books/frontend/products/books/ui/parties/dialogs/PartiesImportDialog";
import { AccountingSetupStepFooter } from "@gr8books/frontend/products/books/ui/accounting-setup/AccountingSetupStepFooter";
import { SetupHelp } from "@gr8books/frontend/products/books/ui/accounting-setup/SetupHelp";

/** Parties from the workbook open in the Parties import preview on this page, where they are checked, edited and saved. */
export function PartiesStep({ wizard }: { wizard: AccountingSetupWizard }) {
  const { records, addRecords } = usePartiesStore();
  const [dialogRows, setDialogRows] = useState<string[][] | null>(null);
  // A new source remounts the preview, so it starts from the new rows.
  const [previewKey, setPreviewKey] = useState(0);
  const openPreview = (rows: string[][]) => {
    setPreviewKey((key) => key + 1);
    setDialogRows(rows);
  };
  const partySheet = wizard.workbookSheet("PARTIES");
  const workbookRows = useMemo(() => (partySheet ? toPartyImportRows(partySheet.sheet, partySheet.mapping) : null), [partySheet]);
  const workbookCount = workbookRows ? workbookRows.length - 1 : 0;
  const countTins = (test: (tin: string) => boolean) => {
    const at = workbookRows?.[0].indexOf("TIN No") ?? -1;
    return at < 0 ? 0 : (workbookRows ?? []).slice(1).filter((row) => test(row[at] ?? "")).length;
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const placeholderTinCount = useMemo(() => countTins(isPlaceholderTin), [workbookRows]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const malformedTinCount = useMemo(() => countTins(isMalformedTin), [workbookRows]);
  const [clearTins, setClearTins] = useState(false);
  const [clearMalformedTins, setClearMalformedTins] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const next = () => wizard.moveBy(1);

  /** Splits one-line addresses by the address list before the preview opens; the user checks every row there before importing. */
  async function openWorkbookRows() {
    if (!workbookRows) return;
    const rows = clearPartyTins(workbookRows, (tin) => (clearTins && isPlaceholderTin(tin)) || (clearMalformedTins && isMalformedTin(tin)));
    const at = rows[0].indexOf("Billing Address Line 1");
    const lines = [...new Set(rows.slice(1).map((row) => row[at] ?? "").filter((line) => line.includes(",")))];
    setPreparing(true);
    try {
      const parts = lines.length > 0 ? await resolvePartyAddresses(lines) : [];
      const split = new Map(lines.flatMap((line, index) => (parts[index] ? [[line, parts[index]] as const] : [])));
      if (lines.length > 0) toast.success(`${split.size} of ${lines.length} addresses were split into barangay, city and province. Check them in the preview.`);
      openPreview(withSplitPartyAddresses(rows, split));
    } catch {
      // The preview still opens; the user fills the address parts there.
      toast.error("Could not split the addresses. Fill in barangay, city and province in the preview.");
      openPreview(rows);
    } finally {
      setPreparing(false);
    }
  }

  const notImported = wizard.showOwnSteps && workbookRows ? Math.max(0, workbookCount - wizard.importedCounts.parties) : 0;

  return (
    <div className={AccountingSetupCardClassName}>
      <div data-spotlight-id="accounting-setup-step-intro" className="flex flex-wrap items-center gap-2">
        <h2 className="text-xl font-semibold">Parties</h2>
        <SetupHelp title="Parties">
          Suppliers, customers, employees and members, saved through the Parties import with its own checks. Their receivable and payable accounts
          come from your Default Accounts. Parties saved here are already saved: Finish does not create them again. You can skip this step.
        </SetupHelp>
      </div>

      <div data-spotlight-id="accounting-setup-step-actions" className="mt-4 grid gap-3 md:grid-cols-2">
        {/* Only the own chart has a workbook. */}
        {wizard.showOwnSteps && (
        <div className="rounded-none border border-black/10 p-4">
          <p className="font-semibold">From your workbook</p>
          <p className="mt-1 text-sm text-darknavy/70">
            {workbookRows
              ? `${workbookCount} part${workbookCount === 1 ? "y" : "ies"} found in sheet "${partySheet?.mapping.name}", inactive ones included.`
              : "No party sheet was found in your workbook."}
          </p>
          {placeholderTinCount > 0 && (
            <label className="mt-2 flex items-start gap-2 border border-amber-300 bg-amber-50 px-2 py-1.5 text-xs text-amber-900">
              <input type="checkbox" className="mt-0.5" checked={clearTins} onChange={(event) => setClearTins(event.target.checked)} />
              <span>
                {placeholderTinCount} part{placeholderTinCount === 1 ? "y has a" : "ies have a"} placeholder TIN such as 1 or 000-000-000, not a real TIN. Clear them?
                TIN can be added later.
              </span>
            </label>
          )}
          {malformedTinCount > 0 && (
            <label className="mt-2 flex items-start gap-2 border border-amber-300 bg-amber-50 px-2 py-1.5 text-xs text-amber-900">
              <input type="checkbox" className="mt-0.5" checked={clearMalformedTins} onChange={(event) => setClearMalformedTins(event.target.checked)} />
              <span>
                {`${malformedTinCount} ${malformedTinCount === 1 ? "party has a TIN" : "parties have a TIN"} without 9, 12 or 14 digits, such as 010-437-929-0000. Clear them so they can be imported? TIN can be corrected later.`}
              </span>
            </label>
          )}
          <button type="button" className={`${moduleHeaderActionClassNames.primary} mt-3`} disabled={!workbookRows || workbookCount === 0 || preparing} onClick={() => void openWorkbookRows()}>
            {preparing ? "Reading addresses..." : "Review and import"}
          </button>
        </div>
        )}
        <div className="rounded-none border border-black/10 p-4">
          <p className="font-semibold">From another file</p>
          <p className="mt-1 text-sm text-darknavy/70">Use the Parties template or paste rows from a spreadsheet.</p>
          <button type="button" className={`${moduleHeaderActionClassNames.secondary} mt-3`} onClick={() => openPreview([])}>
            Open party import
          </button>
        </div>
      </div>
      {wizard.importedCounts.parties > 0 && (
        <p className="mt-3 text-sm font-semibold text-emerald-700">
          {wizard.importedCounts.parties} part{wizard.importedCounts.parties === 1 ? "y" : "ies"} saved.
          {/* Rows left in the file are easy to miss after a valid-rows import (QA 2026-12-16). */}
          {notImported > 0 && <span className="text-amber-800"> {notImported} from your workbook not imported: fix them in Review and import.</span>}
        </p>
      )}

      {/* On the page, not a dialog, so errors are easy to see (decision 2026-12-16). */}
      {dialogRows && (
        <PartiesImportDialog
          key={previewKey}
          existingParties={records}
          initialRows={dialogRows.length > 0 ? dialogRows : undefined}
          // Old systems often keep no address; those parties are imported and completed later (decision 2026-12-15).
          allowBlankAddress
          deferEmployeePayable
          inline
          isOpen
          onClose={() => setDialogRows(null)}
          onImportParties={async (rows) => {
            // Finish creates the Employee Payable disbursement type and assigns it to these employees (decision 2026-12-15).
            const saved = await addRecords(rows, { deferEmployeePayable: true });
            wizard.addImported("parties", saved.length);
            return saved;
          }}
        />
      )}

      <AccountingSetupStepFooter onBack={() => wizard.moveBy(-1)} onSkip={wizard.importedCounts.parties > 0 ? undefined : next}>
        <button type="button" className={moduleHeaderActionClassNames.primary} onClick={next}>
          Continue
        </button>
      </AccountingSetupStepFooter>
    </div>
  );
}
