import { CashDisbursementTotalsSection } from "@gr8books/frontend/products/books/ui/cash-disbursement/shared/CashDisbursementTotalsSection";
import { useMemo, useState } from "react";
import {
  clearRevolvingFundItems,
  createRevolvingFundAccountingRows,
  RevolvingFundCashAccountCode,
  RevolvingFundCashAccountTitle,
} from "@gr8books/frontend/products/books/data/cash-disbursement/revolving-fund/RevolvingFundData";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import { useRevolvingFundEntryLookups } from "@gr8books/frontend/products/books/hooks/cash-disbursement/revolving-fund/useRevolvingFundEntryLookups";
import type { RevolvingFundEntrySectionProps } from "@gr8books/frontend/products/books/types/cash-disbursement/revolving-fund/RevolvingFundTypes";
import { RevolvingFundAccountingEntryTable } from "@gr8books/frontend/products/books/ui/cash-disbursement/revolving-fund/entries/RevolvingFundAccountingEntryTable";
import { RevolvingFundDetailEntryTable } from "@gr8books/frontend/products/books/ui/cash-disbursement/revolving-fund/entries/RevolvingFundDetailEntryTable";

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
      <CashDisbursementTotalsSection
        number={5}
        title="Revolving Fund Totals"
        currency={page.values.currency}
        rows={[
          { label: "Subtotal (Gross Amount)", amount: page.totals.grossAmount },
          { label: "Net of VAT", amount: page.totals.netAmount },
          { label: "Input VAT", amount: page.totals.vatAmount },
          { label: "Less: Withholding Tax", amount: page.totals.ewtAmount, deduction: true },
        ]}
        totalLabel="Amount for Disbursement"
        totalAmount={page.totals.disburseAmount}
      />
      <RevolvingFundAccountingEntryTable
        rows={accountingRows}
        title="Accounting Entries"
        totalCredit={accountingTotals.credit}
        totalDebit={accountingTotals.debit}
        variance={variance}
    />
    </div>
  );
}
