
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
import { useVoucherFund, useFundVoucherAccountingTitle } from "@gr8books/frontend/products/books/hooks/financial-maintenance/fund-maintenance/useFundVoucherAccountingTitle";
import { RevolvingFundAccountingEntryTable } from "@gr8books/frontend/products/books/ui/cash-disbursement/revolving-fund/entries/RevolvingFundAccountingEntryTable";
import { RevolvingFundDetailEntryTable } from "@gr8books/frontend/products/books/ui/cash-disbursement/revolving-fund/entries/RevolvingFundDetailEntryTable";
import { TransactionTotalsSummary } from "@gr8books/frontend/products/books/ui/transactions/layout/TransactionTotalsSummary";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";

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
  const voucherFund = useVoucherFund("REVOLVING_FUND", page.values.fundId);
  const fundAccount = voucherFund?.fundAccount;
  const accountingTitle = useFundVoucherAccountingTitle({
    classification: "REVOLVING_FUND",
    fundId: page.values.fundId,
    isEditable: !page.isReadonly,
    record: page.record,
  });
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
        fundAccount?.code || page.values.accountCode || RevolvingFundCashAccountCode,
        fundAccount?.title || page.values.accountTitle || RevolvingFundCashAccountTitle,
        disbursementTypeOptions,
        vatDefaultAccountOptions,
        ewtDefaultAccountOptions,
        page.values.remarks,
        // The release journal credits the fund under its custodian, not the requestor.
        voucherFund?.custodian.code ?? "",
        voucherFund?.custodian.name ?? page.values.custodianName,
      ),
    [
      fundAccount,
      page.values.accountCode,
      page.values.accountTitle,
      page.values.items,
      page.values.custodianName,
      voucherFund,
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
      <TransactionTotalsSummary
        number={5}
        title="Revolving Fund Totals"
        rows={[
          { label: "Subtotal (Gross Amount)", value: formatRevolvingFundSummaryMoney(page.totals.grossAmount, page.values.currency) },
          { label: "Net of Value Added Tax", value: formatRevolvingFundSummaryMoney(page.totals.netAmount, page.values.currency) },
          { label: "Input Value Added Tax", value: formatRevolvingFundSummaryMoney(page.totals.vatAmount, page.values.currency) },
          { label: "Less: Expanded Withholding Tax", value: formatRevolvingFundSummaryMoney(page.totals.ewtAmount, page.values.currency, true) },
        ]}
        totalLabel="Amount for Disbursement"
        totalValue={formatRevolvingFundSummaryMoney(page.totals.disburseAmount, page.values.currency)}
        className="[&_h2]:text-black [&_dt]:text-black [&_dd]:text-black"
      />
      <RevolvingFundAccountingEntryTable
        rows={accountingRows}
        title={accountingTitle}
        totalCredit={accountingTotals.credit}
        totalDebit={accountingTotals.debit}
        variance={variance}
    />
    </div>
  );
}

function formatRevolvingFundSummaryMoney(amount: number | string, _currency: string, deduction = false) {
  return `${deduction ? "− " : ""}${formatAmount(parseMoneyNumberInput(amount))}`;
}
