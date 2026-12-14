import { useMemo, useState } from "react";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { useTransactionCurrency } from "@gr8books/frontend/shared/hooks/currency/useTransactionCurrency";
import { useBankAccountsStore } from "@gr8books/frontend/products/books/hooks/financial-setup/bank-accounts/useBankAccounts";
import { AccountingSetupCardClassName } from "@gr8books/frontend/products/books/constants/accounting-setup/AccountingSetupConstants";
import { toBankImportRows } from "@gr8books/frontend/products/books/data/accounting-setup/AccountingSetupWorkbookData";
import type { AccountingSetupWizard } from "@gr8books/frontend/products/books/hooks/accounting-setup/useAccountingSetupWizard";
import { BankAccountsImportDialog } from "@gr8books/frontend/products/books/ui/financial-setup/bank-accounts/BankAccountsImportDialog";
import { AccountingSetupStepFooter } from "@gr8books/frontend/products/books/ui/accounting-setup/AccountingSetupStepFooter";

/** Bank accounts from the workbook open in the Bank Accounts import preview, where they are checked, edited and saved. */
export function BankAccountsStep({ wizard }: { wizard: AccountingSetupWizard }) {
  const { banks, addBanks } = useBankAccountsStore();
  const { baseCurrencyCode } = useTransactionCurrency();
  const [dialogRows, setDialogRows] = useState<string[][] | null>(null);
  const workbookRows = useMemo(
    () => (wizard.bankSheet ? toBankImportRows(wizard.bankSheet.sheet, wizard.bankSheet.mapping, baseCurrencyCode) : null),
    [wizard.bankSheet, baseCurrencyCode],
  );
  const workbookCount = workbookRows ? workbookRows.length - 1 : 0;
  const next = () => wizard.setStep(wizard.currentStep + 1);

  return (
    <div className={AccountingSetupCardClassName}>
      <h2 className="text-lg font-semibold">Bank Accounts</h2>
      <p className="mt-1 text-sm text-darknavy/70">Each bank account links to its Cash in Bank account in your new chart by account code. You can skip this and add banks later.</p>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {/* Only the own chart has a workbook. */}
        {wizard.showOwnSteps && (
        <div className="rounded-md border border-darknavy/15 p-4">
          <p className="font-semibold">From your workbook</p>
          <p className="mt-1 text-sm text-darknavy/70">
            {workbookRows
              ? `${workbookCount} bank account(s) found in sheet "${wizard.bankSheet?.mapping.name}", inactive ones included.`
              : "No bank account sheet was found in your workbook."}
          </p>
          <button type="button" className={`${moduleHeaderActionClassNames.primary} mt-3`} disabled={!workbookRows || workbookCount === 0} onClick={() => setDialogRows(workbookRows)}>
            Review and import
          </button>
        </div>
        )}
        <div className="rounded-md border border-darknavy/15 p-4">
          <p className="font-semibold">From another file</p>
          <p className="mt-1 text-sm text-darknavy/70">Use the Bank Accounts template or paste rows from a spreadsheet.</p>
          <button type="button" className={`${moduleHeaderActionClassNames.secondary} mt-3`} onClick={() => setDialogRows([])}>
            Open bank import
          </button>
        </div>
      </div>
      {wizard.importedCounts.banks > 0 && <p className="mt-3 text-sm font-semibold text-emerald-700">{wizard.importedCounts.banks} bank account(s) saved.</p>}

      {dialogRows && (
        <BankAccountsImportDialog
          existingBanks={banks}
          initialRows={dialogRows.length > 0 ? dialogRows : undefined}
          isOpen
          onClose={() => setDialogRows(null)}
          onImportBanks={async (rows) => {
            const saved = await addBanks(rows);
            wizard.addImported("banks", saved.length);
            return saved;
          }}
        />
      )}

      <AccountingSetupStepFooter onBack={() => wizard.setStep(wizard.currentStep - 1)} onSkip={wizard.importedCounts.banks > 0 ? undefined : next}>
        <button type="button" className={moduleHeaderActionClassNames.primary} onClick={next}>
          Continue
        </button>
      </AccountingSetupStepFooter>
    </div>
  );
}
