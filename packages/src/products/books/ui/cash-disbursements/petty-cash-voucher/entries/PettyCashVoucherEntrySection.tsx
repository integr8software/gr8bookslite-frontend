
import { useMemo, useState } from "react";
import {
  clearPettyCashVoucherItems,
  createBlankPettyCashVoucherItem,
  createPettyCashVoucherAccountingRows,
  getPettyCashVoucherSupplierAutoFill,
  hasPettyCashVoucherItemData,
  PettyCashVoucherCashAccountCode,
  PettyCashVoucherCashAccountTitle,
} from "@gr8books/frontend/products/books/data/cash-disbursements/petty-cash-voucher/PettyCashVoucherData";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import { usePettyCashVoucherEntryLookups } from "@gr8books/frontend/products/books/hooks/cash-disbursements/petty-cash-voucher/usePettyCashVoucherEntryLookups";
import { useDisbursementTypeLookup } from "@gr8books/frontend/products/books/hooks/financial-setup/disbursement-types/useDisbursementTypeLookup";
import type { PettyCashVoucherEntrySectionProps } from "@gr8books/frontend/products/books/types/cash-disbursements/petty-cash-voucher/PettyCashVoucherTypes";
import { useVoucherFund, useFundVoucherAccountingTitle } from "@gr8books/frontend/products/books/hooks/financial-setup/funds/useFundVoucherAccountingTitle";
import { PettyCashVoucherAccountingEntryTable } from "@gr8books/frontend/products/books/ui/cash-disbursements/petty-cash-voucher/entries/PettyCashVoucherAccountingEntryTable";
import { PettyCashVoucherDetailEntryTable } from "@gr8books/frontend/products/books/ui/cash-disbursements/petty-cash-voucher/entries/PettyCashVoucherDetailEntryTable";
import { VoucherDetailImportPanel } from "@gr8books/frontend/products/books/ui/transactions/imports/VoucherDetailImportPanel";
import { TransactionTotalsSummary } from "@gr8books/frontend/products/books/ui/transactions/layout/TransactionTotalsSummary";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";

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
  const importTypesQuery = useDisbursementTypeLookup();
  const voucherFund = useVoucherFund("PETTY_CASH", page.values.fundId);
  const fundAccount = voucherFund?.fundAccount;
  const accountingTitle = useFundVoucherAccountingTitle({
    classification: "PETTY_CASH",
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
        fundAccount?.code || page.values.accountCode || PettyCashVoucherCashAccountCode,
        fundAccount?.title || page.values.accountTitle || PettyCashVoucherCashAccountTitle,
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
      <PettyCashVoucherDetailEntryTable
        headerActions={<VoucherDetailImportPanel
          isReadonly={page.isReadonly}
          moduleCode="PCV"
          title="Import Petty Cash Details"
          partyLabel="Supplier/Payee"
          storageKey="gr8books:petty-cash-voucher-import-mappings"
          partyOptions={supplierOptions}
          taxCodes={taxCodes}
          defaultAccounts={(importTypesQuery.data ?? []).map((option) => ({
            id: String(option.id ?? option.value),
            disbursementTypeName: option.name,
            status: "Active",
            type: "EXPENSE",
            accountCode: String(option.accountCode ?? option.label ?? ""),
          }))}
          onImport={(imported) => {
            const items = imported.map((entry) => {
              const type = importTypesQuery.data?.find((option) => String(option.id ?? option.value) === entry.disbursementTypeId);
              const supplier = supplierOptions.find((option) => option.value === entry.partyCode)
                ?? (entry.partyCode && entry.partyName ? {
                  name: entry.partyName,
                  value: entry.partyCode,
                  label: entry.partyCode,
                  vatCode: entry.vatType,
                  atcCode: entry.atcCode,
                } : undefined);
              const amount = entry.debit.toFixed(2);
              const item = {
                ...createBlankPettyCashVoucherItem(entry.particulars),
                disbursementType: type?.value ?? entry.disbursementType ?? "",
                disbursementTypeId: entry.disbursementTypeId,
                type: type?.value ?? entry.disbursementType ?? "",
                accountCode: String(type?.accountCode ?? type?.label ?? ""),
                accountTitle: String(type?.accountTitle ?? type?.description ?? ""),
                particulars: entry.particulars,
                remarks: entry.refId ?? "",
                amount,
              };
              return {
                ...item,
                ...getPettyCashVoucherSupplierAutoFill(supplier, item, {
                  responsibilityCenters: responsibilityCenterOptions,
                  vatOptions,
                  ewtOptions,
                  taxCodes,
                }),
              };
            });
            page.updateItems([...page.values.items.filter((item) => hasPettyCashVoucherItemData(item, page.values.remarks)), ...items]);
          }}
        />}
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
      <TransactionTotalsSummary
        number={5}
        title="Petty Cash Voucher Totals"
        rows={[
          { label: "Subtotal (Gross Amount)", value: formatPettyCashVoucherSummaryMoney(page.totals.grossAmount, page.values.currency) },
          { label: "Net of Value Added Tax", value: formatPettyCashVoucherSummaryMoney(page.totals.netAmount, page.values.currency) },
          { label: "Input Value Added Tax", value: formatPettyCashVoucherSummaryMoney(page.totals.vatAmount, page.values.currency) },
          { label: "Less: Expanded Withholding Tax", value: formatPettyCashVoucherSummaryMoney(page.totals.atcAmount, page.values.currency, true) },
        ]}
        totalLabel="Amount for Disbursement"
        totalValue={formatPettyCashVoucherSummaryMoney(page.totals.disburseAmount, page.values.currency)}
        className="[&_h2]:text-black [&_dt]:text-black [&_dd]:text-black"
      />
      <PettyCashVoucherAccountingEntryTable
        rows={accountingRows}
        title={accountingTitle}
        totalCredit={accountingTotals.credit}
        totalDebit={accountingTotals.debit}
        variance={variance}
      />
    </div>
  );
}

function formatPettyCashVoucherSummaryMoney(amount: number | string, _currency: string, deduction = false) {
  return `${deduction ? "− " : ""}${formatAmount(parseMoneyNumberInput(amount))}`;
}
