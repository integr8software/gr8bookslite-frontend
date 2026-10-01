import { useMemo } from "react";
import {
  DefaultDisbursementEntryColumnOrder,
  DefaultDisbursementEntryColumnWidths,
  DefaultVisibleDisbursementEntryColumnOrder,
  DisbursementEntryColumnLabels,
  DisbursementVoucherAccountingTablePreferencesStorageKey,
  MultiCheckColumnIds,
} from "@/app/src/constants/modules/cash-disbursement/disbursement-voucher/DisbursementVoucherDataEntryConstants";
import { useDataEntryTablePreferences } from "@/app/src/hooks/shared/module/useDataEntryTablePreferences";
import type {
  DisbursementEntryColumnId,
  DisbursementVoucherAccountingEntryTableProps,
} from "@/app/src/types/modules/cash-disbursement/disbursement-voucher/DisbursementVoucherDataEntryTypes";
import { ModuleUi2EntryTable } from "@/app/src/ui/shared/module/module-ui-2/ModuleUi2EntryTable";
import { formatAmount } from "@/app/src/utils/currency.util";

export function DisbursementVoucherAccountingEntryTable({
  accountingColumns,
  accountingRows,
  errors,
  isDebitMemo,
  isMultiCheckNumber,
  isReadonly,
  title,
  copyFromRecords,
  onCopyFrom,
  remarks,
  onRemarksChange,
  onAddEntries,
  onRemoveEntry,
  totalCredit = 0,
  totalDebit = 0,
}: DisbursementVoucherAccountingEntryTableProps) {
  const defaultAccountingColumnLabels = useMemo(() => {
    if (!isDebitMemo) return DisbursementEntryColumnLabels;
    return {
      ...DisbursementEntryColumnLabels,
      checkNo: "Debit Memo No.",
      checkDate: "Debit Memo Date",
      checkStatus: "Debit Memo Status",
    };
  }, [isDebitMemo]);

  const {
    columnOrder: accountingColumnOrder,
    visibleColumnIds: visibleAccountingColumnIds,
    columnWidths: accountingColumnWidths,
    columnLabels: accountingColumnLabels,
  } = useDataEntryTablePreferences<DisbursementEntryColumnId>({
    storageKey: DisbursementVoucherAccountingTablePreferencesStorageKey,
    defaultColumnOrder: DefaultDisbursementEntryColumnOrder,
    defaultVisibleColumnIds: DefaultVisibleDisbursementEntryColumnOrder,
    defaultColumnWidths: DefaultDisbursementEntryColumnWidths,
    defaultColumnLabels: defaultAccountingColumnLabels,
  });

  const hasMultiCheckNumberColumn = Boolean(isMultiCheckNumber);
  const visibleAccountingColumnOrder = accountingColumnOrder.filter((columnId) =>
    MultiCheckColumnIds.has(columnId) ? hasMultiCheckNumberColumn : visibleAccountingColumnIds.includes(columnId),
  );

  const columns = useMemo(
    () =>
      visibleAccountingColumnOrder
        .map((columnId) => {
          const col = accountingColumns?.[columnId];
          if (!col) return null;
          return {
            ...col,
            header: accountingColumnLabels[columnId] || col.header,
            width: accountingColumnWidths[columnId] ?? col.width,
          };
        })
        .filter((col): col is NonNullable<typeof col> => col !== null),
    [accountingColumns, accountingColumnLabels, accountingColumnWidths, visibleAccountingColumnOrder],
  );

  const computedDebit = totalDebit || accountingRows.reduce((sum, r) => sum + Number(r.debit || 0), 0);
  const computedCredit = totalCredit || accountingRows.reduce((sum, r) => sum + Number(r.credit || 0), 0);
  const signedVariance = computedDebit - computedCredit;
  const orderedAccountingRows = useMemo(
    () =>
      [...accountingRows].sort((first, second) => {
        const firstRank = Number(first.debit || 0) > 0 ? 0 : Number(first.credit || 0) > 0 ? 1 : 2;
        const secondRank = Number(second.debit || 0) > 0 ? 0 : Number(second.credit || 0) > 0 ? 1 : 2;
        return firstRank - secondRank;
      }),
    [accountingRows],
  );

  return (
    <div className="grid gap-3">
      {title}
      <ModuleUi2EntryTable
        columns={columns}
        rows={orderedAccountingRows}
        copyFromRecords={copyFromRecords}
        error={errors.lineEntries}
        isReadonly={isReadonly}
        onAddRows={onAddEntries ?? (() => undefined)}
        onRemoveRows={onRemoveEntry ? (ids) => ids.forEach((id) => onRemoveEntry(id)) : undefined}
        debitTotal={formatAmount(computedDebit)}
        creditTotal={formatAmount(computedCredit)}
        variance={formatSignedAmount(signedVariance)}
        remarks={remarks}
        onCopyFrom={onCopyFrom}
        onRemarksChange={onRemarksChange}
      />
    </div>
  );
}

function formatSignedAmount(amount: number) {
  const formattedAmount = formatAmount(Math.abs(amount));
  return amount < 0 ? `(${formattedAmount})` : formattedAmount;
}
