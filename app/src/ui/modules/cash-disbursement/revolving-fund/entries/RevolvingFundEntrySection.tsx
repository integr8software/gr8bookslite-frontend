import { useMemo, useState } from "react";
import {
  clearRevolvingFundItems,
  createRevolvingFundAccountingRows,
  RevolvingFundCashAccountCode,
  RevolvingFundCashAccountTitle,
} from "@/app/src/data/modules/cash-disbursement/revolving-fund/RevolvingFundData";
import { parseMoneyNumberInput } from "@/app/src/data/shared/money/MoneyNumberData";
import { useRevolvingFundEntryLookups } from "@/app/src/hooks/modules/cash-disbursement/revolving-fund/useRevolvingFundEntryLookups";
import type { RevolvingFundEntrySectionProps } from "@/app/src/types/modules/cash-disbursement/revolving-fund/RevolvingFundTypes";
import { RevolvingFundAccountingEntryTable } from "@/app/src/ui/modules/cash-disbursement/revolving-fund/entries/RevolvingFundAccountingEntryTable";
import { RevolvingFundDetailEntryTable } from "@/app/src/ui/modules/cash-disbursement/revolving-fund/entries/RevolvingFundDetailEntryTable";
import { ModuleSection } from "@/app/src/ui/shared/module/transaction-layout/ModuleSection";

export function RevolvingFundEntrySection({
  canAddDisbursementType,
  canAddResponsibilityCenter,
  canAddSupplier,
  onOpenDisbursementTypeDrawer,
  onOpenResponsibilityCenterDrawer,
  onOpenSupplierDrawer,
  page,
}: RevolvingFundEntrySectionProps) {
  const [disbursementTypeSearch, setDisbursementTypeSearch] = useState("");
  const [responsibilityCenterSearch, setResponsibilityCenterSearch] = useState("");
  const [supplierSearch, setSupplierSearch] = useState("");
  const {
    disbursementTypeOptions,
    ewtDefaultAccountOptions,
    ewtOptions,
    handleDisbursementTypeLookupOpen,
    handleResponsibilityCenterLookupOpen,
    handleSupplierLookupOpen,
    handleTaxLookupOpen,
    responsibilityCenterOptions,
    supplierOptions,
    taxCodes,
    vatDefaultAccountOptions,
    vatOptions,
  } = useRevolvingFundEntryLookups({
    disbursementTypeSearch,
    items: page.values.items,
    responsibilityCenterSearch,
    supplierSearch,
  });

  const accountingRows = useMemo(
    () =>
      createRevolvingFundAccountingRows(
        page.values.items,
        page.values.accountCode || RevolvingFundCashAccountCode,
        page.values.accountTitle || RevolvingFundCashAccountTitle,
        disbursementTypeOptions,
        vatDefaultAccountOptions,
        ewtDefaultAccountOptions,
        page.values.remarks,
        page.values.partyCode,
        page.values.partyName,
      ),
    [
      page.values.accountCode,
      page.values.accountTitle,
      page.values.items,
      page.values.partyCode,
      page.values.partyName,
      page.values.remarks,
      disbursementTypeOptions,
      ewtDefaultAccountOptions,
      vatDefaultAccountOptions,
    ],
  );

  const accountingTotals = useMemo(
    () =>
      accountingRows.reduce(
        (totals, row) => ({
          debit: totals.debit + parseMoneyNumberInput(row.debit),
          credit: totals.credit + parseMoneyNumberInput(row.credit),
        }),
        { debit: 0, credit: 0 },
      ),
    [accountingRows],
  );
  const variance = Math.abs(accountingTotals.debit - accountingTotals.credit);
  return (
    <div className="grid gap-5">
      <ModuleSection number={3} title="Revolving Fund Details" flush collapsible>
        <RevolvingFundDetailEntryTable
          canAddDisbursementType={canAddDisbursementType}
          canAddResponsibilityCenter={canAddResponsibilityCenter}
          canAddSupplier={canAddSupplier}
          disbursementTypeOptions={disbursementTypeOptions}
          errors={page.errors}
          ewtOptions={ewtOptions}
          isReadonly={page.isReadonly}
          items={page.values.items}
          onAddItems={page.addItems}
          onClearItems={(action) => page.updateItems(clearRevolvingFundItems(page.values.items, action, page.values.remarks))}
          onDuplicateItem={page.duplicateItem}
          onInsertItem={page.insertItem}
          onMoveItem={page.moveItem}
          onRemoveItem={page.removeItem}
          onUpdateItem={page.updateItem}
          onUpdateItems={page.updateItems}
          responsibilityCenterOptions={responsibilityCenterOptions}
          remarks={page.values.remarks}
          supplierOptions={supplierOptions}
          taxCodes={taxCodes}
          totals={page.totals}
          title="Revolving Fund Details"
          vatOptions={vatOptions}
          onDisbursementTypeLookupOpen={handleDisbursementTypeLookupOpen}
          onOpenDisbursementTypeDrawer={onOpenDisbursementTypeDrawer}
          onOpenResponsibilityCenterDrawer={onOpenResponsibilityCenterDrawer}
          onOpenSupplierDrawer={onOpenSupplierDrawer}
          onResponsibilityCenterLookupOpen={handleResponsibilityCenterLookupOpen}
          onSupplierLookupOpen={handleSupplierLookupOpen}
          onSupplierSearchChange={setSupplierSearch}
          onDisbursementTypeSearchChange={setDisbursementTypeSearch}
          onResponsibilityCenterSearchChange={setResponsibilityCenterSearch}
          onTaxLookupOpen={handleTaxLookupOpen}
        />
      </ModuleSection>
      <ModuleSection number={4} title="Accounting Entries" flush collapsible>
        <RevolvingFundAccountingEntryTable
          rows={accountingRows}
          title="Accounting Entries"
          totalCredit={accountingTotals.credit}
          totalDebit={accountingTotals.debit}
          variance={variance}
        />
      </ModuleSection>
    </div>
  );
}
