import { useMemo, useState } from "react";
import {
  clearPettyCashVoucherItems,
  createPettyCashVoucherAccountingRows,
  PettyCashVoucherCashAccountCode,
  PettyCashVoucherCashAccountTitle,
} from "@/app/src/data/modules/cash-disbursement/petty-cash-voucher/PettyCashVoucherData";
import { parseMoneyNumberInput } from "@/app/src/data/shared/money/MoneyNumberData";
import { usePettyCashVoucherEntryLookups } from "@/app/src/hooks/modules/cash-disbursement/petty-cash-voucher/usePettyCashVoucherEntryLookups";
import { useDebounce } from "@/app/src/hooks/shared/useDebounce";
import type {
  PettyCashVoucherEntrySectionProps,
  PettyCashVoucherEntryTab,
} from "@/app/src/types/modules/cash-disbursement/petty-cash-voucher/PettyCashVoucherTypes";
import { PettyCashVoucherAccountingEntryTable } from "@/app/src/ui/modules/cash-disbursement/petty-cash-voucher/entries/PettyCashVoucherAccountingEntryTable";
import { PettyCashVoucherDetailEntryTable } from "@/app/src/ui/modules/cash-disbursement/petty-cash-voucher/entries/PettyCashVoucherDetailEntryTable";
import {
  PettyCashVoucherAccountingEntryView,
  PettyCashVoucherEntryTabs,
  PettyCashVoucherItemEntryView,
} from "@/app/src/ui/modules/cash-disbursement/petty-cash-voucher/entries/PettyCashVoucherEntryTabs";

export function PettyCashVoucherEntrySection({
  canAddDisbursementType,
  canAddResponsibilityCenter,
  canAddSupplier,
  onOpenDisbursementTypeDrawer,
  onOpenResponsibilityCenterDrawer,
  onOpenSupplierDrawer,
  page,
}: PettyCashVoucherEntrySectionProps) {
  const [entryView, setEntryView] = useState<PettyCashVoucherEntryTab>(PettyCashVoucherItemEntryView);
  const [disbursementTypeSearch, setDisbursementTypeSearch] = useState("");
  const [responsibilityCenterSearch, setResponsibilityCenterSearch] = useState("");
  const [supplierSearch, setSupplierSearch] = useState("");
  const debouncedDisbursementTypeSearch = useDebounce(disbursementTypeSearch, 500);
  const debouncedResponsibilityCenterSearch = useDebounce(responsibilityCenterSearch, 500);
  const debouncedSupplierSearch = useDebounce(supplierSearch, 500);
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
  } = usePettyCashVoucherEntryLookups({
    disbursementTypeSearch: debouncedDisbursementTypeSearch,
    items: page.values.items,
    responsibilityCenterSearch: debouncedResponsibilityCenterSearch,
    supplierSearch: debouncedSupplierSearch,
  });

  const accountingRows = useMemo(
    () =>
      createPettyCashVoucherAccountingRows(
        page.values.items,
        page.values.accountCode || PettyCashVoucherCashAccountCode,
        page.values.accountTitle || PettyCashVoucherCashAccountTitle,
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
  const title = <PettyCashVoucherEntryTabs activeTab={entryView} onTabChange={setEntryView} />;

  if (entryView === PettyCashVoucherAccountingEntryView) {
    return (
      <PettyCashVoucherAccountingEntryTable
        rows={accountingRows}
        title={title}
        totalCredit={accountingTotals.credit}
        totalDebit={accountingTotals.debit}
        variance={variance}
      />
    );
  }

  return (
    <PettyCashVoucherDetailEntryTable
      canAddDisbursementType={canAddDisbursementType}
      canAddResponsibilityCenter={canAddResponsibilityCenter}
      canAddSupplier={canAddSupplier}
      disbursementTypeOptions={disbursementTypeOptions}
      errors={page.errors}
      ewtOptions={ewtOptions}
      isReadonly={page.isReadonly}
      items={page.values.items}
      onAddItems={page.addItems}
      onClearItems={(action) =>
        page.updateItems(clearPettyCashVoucherItems(page.values.items, action, page.values.remarks))
      }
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
      title={title}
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
  );
}
