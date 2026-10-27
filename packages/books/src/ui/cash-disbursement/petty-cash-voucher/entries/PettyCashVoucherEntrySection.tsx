import { CashDisbursementTotalsSection } from "@gr8books/books/ui/cash-disbursement/shared/CashDisbursementTotalsSection";
import { useMemo, useState } from "react";
import {
  clearPettyCashVoucherItems,
  createPettyCashVoucherAccountingRows,
  PettyCashVoucherCashAccountCode,
  PettyCashVoucherCashAccountTitle,
} from "@gr8books/books/data/cash-disbursement/petty-cash-voucher/PettyCashVoucherData";
import { parseMoneyNumberInput } from "@gr8books/shared/utils/money.util";
import { usePettyCashVoucherEntryLookups } from "@gr8books/books/hooks/cash-disbursement/petty-cash-voucher/usePettyCashVoucherEntryLookups";
import type { PettyCashVoucherEntrySectionProps } from "@gr8books/books/types/cash-disbursement/petty-cash-voucher/PettyCashVoucherTypes";
import { PettyCashVoucherAccountingEntryTable } from "@gr8books/books/ui/cash-disbursement/petty-cash-voucher/entries/PettyCashVoucherAccountingEntryTable";
import { PettyCashVoucherDetailEntryTable } from "@gr8books/books/ui/cash-disbursement/petty-cash-voucher/entries/PettyCashVoucherDetailEntryTable";

export function PettyCashVoucherEntrySection({
  canAddDisbursementType,
  canAddResponsibilityCenter,
  canAddSupplier,
  onOpenDisbursementTypeDrawer,
  onOpenResponsibilityCenterDrawer,
  onOpenSupplierDrawer,
  page,
}: PettyCashVoucherEntrySectionProps) {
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
  } = usePettyCashVoucherEntryLookups({
    disbursementTypeSearch,
    items: page.values.items,
    responsibilityCenterSearch,
    supplierSearch,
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
  return (
    <div className="grid gap-5">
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
        onClearItems={(action) => page.updateItems(clearPettyCashVoucherItems(page.values.items, action, page.values.remarks))}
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
      <CashDisbursementTotalsSection
        number={5}
        title="Petty Cash Voucher Totals"
        currency={page.values.currency}
        rows={[
          { label: "Subtotal (Gross Amount)", amount: page.totals.grossAmount },
          { label: "Net of VAT", amount: page.totals.netAmount },
          { label: "Input VAT", amount: page.totals.vatAmount },
          { label: "Less: Withholding Tax", amount: page.totals.atcAmount, deduction: true },
        ]}
        totalLabel="Amount for Disbursement"
        totalAmount={page.totals.disburseAmount}
      />
      <PettyCashVoucherAccountingEntryTable
        rows={accountingRows}
        isReadonly={page.isReadonly}
        onUpdateParticulars={(sourceItemId, particulars) => page.updateItem(sourceItemId, { particulars })}
        totalCredit={accountingTotals.credit}
        totalDebit={accountingTotals.debit}
        variance={variance}
      />
    </div>
  );
}
