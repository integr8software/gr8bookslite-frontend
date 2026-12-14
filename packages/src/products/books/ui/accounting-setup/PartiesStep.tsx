import { useMemo, useState } from "react";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { usePartiesStore } from "@gr8books/frontend/products/books/hooks/parties/useParties";
import { AccountingSetupCardClassName } from "@gr8books/frontend/products/books/constants/accounting-setup/AccountingSetupConstants";
import { toPartyImportRows } from "@gr8books/frontend/products/books/data/accounting-setup/AccountingSetupWorkbookData";
import type { AccountingSetupWizard } from "@gr8books/frontend/products/books/hooks/accounting-setup/useAccountingSetupWizard";
import { PartiesImportDialog } from "@gr8books/frontend/products/books/ui/parties/dialogs/PartiesImportDialog";
import { AccountingSetupStepFooter } from "@gr8books/frontend/products/books/ui/accounting-setup/AccountingSetupStepFooter";

/** Parties from the workbook open in the Parties import preview, where they are checked, edited and saved. */
export function PartiesStep({ wizard }: { wizard: AccountingSetupWizard }) {
  const { records, addRecords } = usePartiesStore();
  const [dialogRows, setDialogRows] = useState<string[][] | null>(null);
  const workbookRows = useMemo(() => (wizard.partySheet ? toPartyImportRows(wizard.partySheet.sheet, wizard.partySheet.mapping) : null), [wizard.partySheet]);
  const workbookCount = workbookRows ? workbookRows.length - 1 : 0;
  const next = () => wizard.setStep(wizard.currentStep + 1);

  return (
    <div className={AccountingSetupCardClassName}>
      <h2 className="text-lg font-semibold">Parties</h2>
      <p className="mt-1 text-sm text-darknavy/70">
        Suppliers, customers, employees and members. Their receivable and payable accounts come from the Default Accounts you just set. You can skip this
        and add parties later.
      </p>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {/* Only the own chart has a workbook. */}
        {wizard.showOwnSteps && (
        <div className="rounded-md border border-darknavy/15 p-4">
          <p className="font-semibold">From your workbook</p>
          <p className="mt-1 text-sm text-darknavy/70">
            {workbookRows
              ? `${workbookCount} part${workbookCount === 1 ? "y" : "ies"} found in sheet "${wizard.partySheet?.mapping.name}", inactive ones included.`
              : "No party sheet was found in your workbook."}
          </p>
          <button type="button" className={`${moduleHeaderActionClassNames.primary} mt-3`} disabled={!workbookRows || workbookCount === 0} onClick={() => setDialogRows(workbookRows)}>
            Review and import
          </button>
        </div>
        )}
        <div className="rounded-md border border-darknavy/15 p-4">
          <p className="font-semibold">From another file</p>
          <p className="mt-1 text-sm text-darknavy/70">Use the Parties template or paste rows from a spreadsheet.</p>
          <button type="button" className={`${moduleHeaderActionClassNames.secondary} mt-3`} onClick={() => setDialogRows([])}>
            Open party import
          </button>
        </div>
      </div>
      {wizard.importedCounts.parties > 0 && <p className="mt-3 text-sm font-semibold text-emerald-700">{wizard.importedCounts.parties} part{wizard.importedCounts.parties === 1 ? "y" : "ies"} saved.</p>}

      {dialogRows && (
        <PartiesImportDialog
          existingParties={records}
          initialRows={dialogRows.length > 0 ? dialogRows : undefined}
          isOpen
          onClose={() => setDialogRows(null)}
          onImportParties={async (rows) => {
            const saved = await addRecords(rows);
            wizard.addImported("parties", saved.length);
            return saved;
          }}
        />
      )}

      <AccountingSetupStepFooter onBack={() => wizard.setStep(wizard.currentStep - 1)} onSkip={wizard.importedCounts.parties > 0 ? undefined : next}>
        <button type="button" className={moduleHeaderActionClassNames.primary} onClick={next}>
          Continue
        </button>
      </AccountingSetupStepFooter>
    </div>
  );
}
