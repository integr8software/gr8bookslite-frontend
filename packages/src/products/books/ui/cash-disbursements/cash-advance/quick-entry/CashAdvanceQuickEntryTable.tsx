import { Plus, Trash2 } from "lucide-react";
import type { ReactNode } from "react";
import { CashAdvanceQuickEntryMaxRows } from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-advance/CashAdvanceImportConstants";
import { formatCashAdvanceAmount } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-advance/CashAdvanceData";
import type { useCashAdvanceQuickEntryPage } from "@gr8books/frontend/products/books/hooks/cash-disbursements/cash-advance/useCashAdvanceQuickEntryPage";
import type {
  CashAdvanceQuickEntryLookupOption,
  CashAdvanceQuickEntryRow,
} from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceQuickEntryTypes";
import { ModuleDataEntry, type ModuleDataEntryColumn } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import { ModuleDataEntryDropdownCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryDropdownCell";
import { ModuleDataEntryInputCell, moduleDataEntryInputClassName } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryInputCell";
import { ModuleDataEntryReadonlyCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryReadonlyCell";
import { MoneyNumberField } from "@gr8books/frontend/shared/ui/form-controls/money/MoneyNumberField";
import { ModuleTooltip } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleTooltip";

type QuickEntryPage = ReturnType<typeof useCashAdvanceQuickEntryPage>;

const toDropdownOptions = (options: CashAdvanceQuickEntryLookupOption[]) =>
  options.map((option) => ({ name: option.name, value: option.value, label: option.code && option.code !== option.name ? option.code : undefined }));

export function CashAdvanceQuickEntryTable({ page, applyControls }: { page: QuickEntryPage; applyControls: ReactNode }) {
  const { lookups } = page;
  const typeOptions = toDropdownOptions(lookups.cashAdvanceTypes);
  const employeeOptions = toDropdownOptions(lookups.employees);
  const centerOptions = toDropdownOptions(lookups.responsibilityCenters);
  const projectOptions = toDropdownOptions(lookups.projects);
  const paymentOptions = toDropdownOptions(lookups.paymentMethods);
  const bankOptions = toDropdownOptions(lookups.banks);
  const usesBank = (row: CashAdvanceQuickEntryRow) => ["Check", "Debit Memo", "Bank Transfer"].includes(page.paymentTypeByName.get(row.paymentMethod) ?? "");
  const isBankTransfer = (row: CashAdvanceQuickEntryRow) => page.paymentTypeByName.get(row.paymentMethod) === "Bank Transfer";
  const formatOptional = (value: string | null | undefined) => (value?.trim() ? formatCashAdvanceAmount(value) : "No limit");

  const dropdown = (field: keyof CashAdvanceQuickEntryRow, options: ReturnType<typeof toDropdownOptions>, placeholder: string) =>
    function renderDropdown(row: CashAdvanceQuickEntryRow, _index: number, context: { fieldId: string; fieldName: string }) {
      return (
        <ModuleDataEntryDropdownCell
          id={context.fieldId}
          name={context.fieldName}
          value={row[field]}
          options={options}
          placeholder={placeholder}
          onChange={(value) => page.updateRow(row.id, field, String(value ?? ""))}
        />
      );
    };
  const text = (field: keyof CashAdvanceQuickEntryRow, type: "text" | "date" = "text", isDisabled?: (row: CashAdvanceQuickEntryRow) => boolean) =>
    function renderText(row: CashAdvanceQuickEntryRow, _index: number, context: { fieldId: string; fieldName: string }) {
      const disabled = isDisabled?.(row) ?? false;
      return (
        <ModuleDataEntryInputCell
          id={context.fieldId}
          name={context.fieldName}
          type={type}
          value={disabled ? "" : row[field]}
          readOnly={disabled}
          onChange={(value) => page.updateRow(row.id, field, value)}
        />
      );
    };

  const columns: ModuleDataEntryColumn<CashAdvanceQuickEntryRow>[] = [
    { id: "cashAdvanceTypeId", header: "Cash Advance Type", isRequired: true, width: 200, widthClassName: "min-w-50", renderCell: dropdown("cashAdvanceTypeId", typeOptions, "Select type") },
    { id: "requestorCode", header: "Requestor", isRequired: true, stickyLeft: true, width: 200, widthClassName: "min-w-50", renderCell: dropdown("requestorCode", employeeOptions, "Select requestor") },
    { id: "recipientCode", header: "Advance Recipient", isRequired: true, stickyLeft: true, width: 210, widthClassName: "min-w-52", renderCell: dropdown("recipientCode", employeeOptions, "Select employee") },
    {
      id: "amount", header: "Amount", isRequired: true, width: 140, widthClassName: "min-w-35",
      renderCell: (row, _index, context) => (
        <>
          <label htmlFor={context.fieldId} className="sr-only">{context.fieldName}</label>
          <MoneyNumberField id={context.fieldId} name={context.fieldName} value={row.amount} min="0" onValueChange={(value) => page.updateRow(row.id, "amount", value)} className={`${moduleDataEntryInputClassName} text-right tabular-nums`} />
        </>
      ),
    },
    {
      id: "balance", header: "Limit / Balance", width: 170, widthClassName: "min-w-42",
      renderCell: (row) => {
        const balance = page.employeeBalanceByCode.get(row.recipientCode.trim());
        const value = balance ? `${formatOptional(balance.limit)} / ${formatOptional(balance.available)}` : "";
        return <ModuleDataEntryReadonlyCell align="right" value={value} title="Current limit and balance. The final check runs when the draft is submitted." />;
      },
    },
    { id: "documentDate", header: "CA Date", isRequired: true, width: 150, widthClassName: "min-w-38", renderCell: text("documentDate", "date") },
    { id: "dateNeeded", header: "Date Needed", width: 150, widthClassName: "min-w-38", renderCell: text("dateNeeded", "date") },
    {
      id: "expectedEventDate", header: "Expected Event Date / Time", width: 220, widthClassName: "min-w-52",
      renderCell: (row, _index, context) => {
        const basis = page.typeById.get(row.cashAdvanceTypeId)?.dueDateBasis || page.defaultDueDateBasis;
        return <ModuleDataEntryInputCell id={context.fieldId} name={context.fieldName} type={basis === "ACTUAL_ARRIVAL" ? "datetime-local" : "date"} value={row.expectedEventDate} onChange={(value) => page.updateRow(row.id, "expectedEventDate", value)} />;
      },
    },
    {
      id: "liquidationTerm", header: "Liquidation Term", width: 160, widthClassName: "min-w-40",
      renderCell: (row) => <ModuleDataEntryReadonlyCell value={page.typeById.get(row.cashAdvanceTypeId)?.liquidationTermName ?? ""} />,
    },
    {
      id: "disbursementType", header: "Disbursement Type", width: 200, widthClassName: "min-w-50",
      renderCell: (row) => {
        const type = page.typeById.get(row.cashAdvanceTypeId);
        const value = type ? type.advanceAccountTitle ?? "Advance Account required" : "";
        return <ModuleDataEntryReadonlyCell value={value} title={value} />;
      },
    },
    { id: "responsibilityCenter", header: "Responsibility Center", width: 200, widthClassName: "min-w-50", renderCell: dropdown("responsibilityCenter", centerOptions, "Select center") },
    { id: "projectName", header: "Project", width: 200, widthClassName: "min-w-50", renderCell: dropdown("projectName", projectOptions, "Select project") },
    { id: "paymentMethod", header: "Payment Method", width: 170, widthClassName: "min-w-42", renderCell: dropdown("paymentMethod", paymentOptions, "Select method") },
    {
      id: "fromBankId", header: "From Bank", width: 220, widthClassName: "min-w-55",
      renderCell: (row, index, context) => (usesBank(row) ? dropdown("fromBankId", bankOptions, "Select bank")(row, index, context) : <ModuleDataEntryReadonlyCell value="" title="Choose a check, debit memo or bank transfer Payment Method first." />),
    },
    { id: "toBank", header: "To Bank", width: 160, widthClassName: "min-w-40", renderCell: text("toBank", "text", (row) => !isBankTransfer(row)) },
    { id: "toAccountNo", header: "To Account No.", width: 160, widthClassName: "min-w-40", renderCell: text("toAccountNo", "text", (row) => !isBankTransfer(row)) },
    { id: "particulars", header: "Particulars", width: 240, widthClassName: "min-w-60", renderCell: text("particulars") },
    { id: "remarks", header: "Remarks", width: 240, widthClassName: "min-w-60", renderCell: text("remarks") },
    {
      id: "remove", header: "", width: 54, widthClassName: "min-w-14", preserveWidth: true,
      renderCell: (row, index) => (
        <div className="flex h-8 items-center justify-center">
          <ModuleTooltip title="Remove row">
            <button type="button" aria-label={`Remove row ${index + 1}`} className="inline-flex h-7 w-7 items-center justify-center rounded text-coralpink hover:bg-coralpink/10" onClick={() => page.removeRow(row.id)}>
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </ModuleTooltip>
        </div>
      ),
    },
  ];

  const rowErrors = Object.entries(page.errors)
    .map(([rowId, message]) => `Row ${page.rows.findIndex((row) => row.id === rowId) + 1}: ${message}`)
    .join(" · ");
  const isFull = page.rows.length >= CashAdvanceQuickEntryMaxRows;

  return (
    <ModuleDataEntry
      bordered
      isSquare
      hideAddButton
      hideFooter
      hideRowActionMenu
      isReadonly={false}
      columns={columns}
      emptyRowLabel="cash advance row"
      error={rowErrors || undefined}
      rows={page.rows}
      title="Quick Entry Details"
      headerActions={applyControls}
      toolbarActions={[
        { id: "add-one", label: "Add Row", icon: Plus, disabled: isFull, onSelect: () => page.addRows(1) },
        { id: "add-five", label: "Add 5 Rows", icon: Plus, disabled: isFull, onSelect: () => page.addRows(5) },
      ]}
      onAddRows={page.addRows}
      onDuplicateRow={() => undefined}
      onInsertRow={page.insertRow}
      onMoveRow={() => undefined}
      onRemoveRow={page.removeRow}
    />
  );
}
