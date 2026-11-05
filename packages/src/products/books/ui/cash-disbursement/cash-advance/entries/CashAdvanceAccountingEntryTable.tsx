import { useMemo } from "react";
import { createCashAdvanceAccountingRows, formatCashAdvanceAmount } from "@gr8books/frontend/products/books/data/cash-disbursement/cash-advance/CashAdvanceData";
import type { CashAdvanceAccountingEntry, CashAdvanceItem } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceTypes";
import { ModuleDataEntry, type ModuleDataEntryColumn } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import { ModuleDataEntryReadonlyCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryReadonlyCell";
import { ModuleDataEntryRemarksCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryRemarksCell";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";

const columns: ModuleDataEntryColumn<CashAdvanceAccountingEntry>[] = [
  { id: "partyName", header: "Party Name", width: 220, widthClassName: "min-w-[220px]", renderCell: (row) => <ModuleDataEntryReadonlyCell value={row.partyName} /> },
  { id: "accountCode", header: "Account Code", width: 160, widthClassName: "min-w-[160px]", renderCell: (row) => <ModuleDataEntryReadonlyCell value={row.accountCode} /> },
  { id: "accountTitle", header: "Account Title", width: 220, widthClassName: "min-w-[220px]", renderCell: (row) => <ModuleDataEntryReadonlyCell value={row.accountTitle} /> },
  { id: "debit", header: "Debit", width: 105, widthClassName: "min-w-[105px]", renderCell: (row) => <ModuleDataEntryReadonlyCell align="right" value={row.debit === "0.00" ? "" : formatCashAdvanceAmount(row.debit)} /> },
  { id: "credit", header: "Credit", width: 105, widthClassName: "min-w-[105px]", renderCell: (row) => <ModuleDataEntryReadonlyCell align="right" value={row.credit === "0.00" ? "" : formatCashAdvanceAmount(row.credit)} /> },
  { id: "particulars", header: "Particulars", width: 260, widthClassName: "min-w-[260px]", renderCell: (row, _index, context) => (
    <ModuleDataEntryRemarksCell
      inputId={context.fieldId}
      inputName={context.fieldName}
      isReadonly
      dialogTitle="Particulars"
      value={row.particulars}
      placeholder=""
      textareaId={`${context.fieldId}-dialog`}
      onChange={() => undefined}
    />
  ) },
];

export function CashAdvanceAccountingEntryTable({
  accountCode,
  accountTitle,
  items,
  remarks,
}: {
  accountCode: string;
  accountTitle: string;
  items: CashAdvanceItem[];
  remarks: string;
}) {
  const accountingRows = useMemo(() => createCashAdvanceAccountingRows(items, accountCode, accountTitle, remarks), [items, accountCode, accountTitle, remarks]);
  const totals = accountingRows.reduce((amount, row) => ({
    debit: amount.debit + parseMoneyNumberInput(row.debit),
    credit: amount.credit + parseMoneyNumberInput(row.credit),
  }), { debit: 0, credit: 0 });
  const variance = Math.abs(totals.debit - totals.credit);
  const rows = accountingRows.length ? accountingRows : [{
    id: "ca-accounting-cash-placeholder", accountCode: "", accountTitle: "Cash", debit: "0.00", credit: "0.00",
    partyCode: "", partyName: "", particulars: "", responsibilityCenter: "",
  }];

  return (
    <ModuleDataEntry
      rowNumberColumnWidth={48}
      autoGrow
      integratedHeader
      bordered
      collapsible
      collapseOnHeaderClick
      hideAddButton
      sectionNumber={6}
      title="Accounting Entries"
      emptyRowLabel="row"
      summaryEndContent={<span className={`text-sm font-semibold ${variance < 0.001 ? "text-emerald-700" : "text-coralpink"}`}>Variance: {formatCashAdvanceAmount(variance)}</span>}
      columns={columns}
      rows={rows}
      isReadonly
      isDraggable={false}
      onAddRows={() => undefined}
      onDuplicateRow={() => undefined}
      onInsertRow={() => undefined}
      onMoveRow={() => undefined}
      onRemoveRow={() => undefined}
      summaryRowHeader="Totals"
      summaryCells={{ debit: formatCashAdvanceAmount(totals.debit), credit: formatCashAdvanceAmount(totals.credit), particulars: variance < 0.001 ? "Balanced" : `Difference: ${formatCashAdvanceAmount(variance)}` }}
    />
  );
}
