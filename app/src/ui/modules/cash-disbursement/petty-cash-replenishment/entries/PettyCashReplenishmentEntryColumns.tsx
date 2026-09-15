import type {
  PettyCashReplenishmentAccountingEntryColumnsParams,
  PettyCashReplenishmentAccountingColumnId,
  PettyCashReplenishmentAccountingEntry,
  PettyCashReplenishmentDetailEntryColumnsParams,
  PettyCashReplenishmentEntry,
  PettyCashReplenishmentEntryColumnId,
} from "@/app/src/types/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentTypes";
import type { ModuleDataEntryColumn } from "@/app/src/ui/shared/module/module-data-entry/ModuleDataEntry";
import { ModuleDataEntryDropdownCell } from "@/app/src/ui/shared/module/module-data-entry/ModuleDataEntryDropdownCell";
import { ModuleDataEntryInputCell } from "@/app/src/ui/shared/module/module-data-entry/ModuleDataEntryInputCell";
import { ModuleDataEntryMoneyCell } from "@/app/src/ui/shared/module/module-data-entry/ModuleDataEntryMoneyCell";
import { ModuleDataEntryReadonlyCell } from "@/app/src/ui/shared/module/module-data-entry/ModuleDataEntryReadonlyCell";
import { ModuleDataEntryRemarksCell } from "@/app/src/ui/shared/module/module-data-entry/ModuleDataEntryRemarksCell";

export function createPettyCashReplenishmentLineColumns({
  columnLabels,
  columnWidths,
  employeeOptions = [],
  onEmployeeLookupOpen,
  onEmployeeSearchChange,
  page,
}: PettyCashReplenishmentDetailEntryColumnsParams): Record<
  PettyCashReplenishmentEntryColumnId,
  ModuleDataEntryColumn<PettyCashReplenishmentEntry>
> {
  return {
    pettyCashNo: {
      header: columnLabels.pettyCashNo,
      id: "pettyCashNo",
      width: columnWidths.pettyCashNo,
      widthClassName: "w-auto",
      renderCell: (row, _index, context) => (
        <ModuleDataEntryInputCell
          id={context.fieldId}
          name={context.fieldName}
          value={row.pettyCashNo}
          readOnly={page.isReadonly}
          placeholder="PCV No."
          onChange={(value) => page.updateEntry(row.id, { pettyCashNo: value })}
        />
      ),
    },
    pettyCashDate: {
      header: columnLabels.pettyCashDate,
      id: "pettyCashDate",
      width: columnWidths.pettyCashDate,
      widthClassName: "w-auto",
      renderCell: (row, _index, context) => (
        <ModuleDataEntryInputCell
          id={context.fieldId}
          name={context.fieldName}
          type="date"
          value={row.pettyCashDate}
          readOnly={page.isReadonly}
          placeholder="Select Date"
          onChange={(value) => page.updateEntry(row.id, { pettyCashDate: value })}
        />
      ),
    },
    employee: {
      header: columnLabels.employee,
      id: "employee",
      width: columnWidths.employee,
      widthClassName: "w-auto",
      renderCell: (row, _index, context) => (
        <ModuleDataEntryDropdownCell
          id={context.fieldId}
          name={context.fieldName}
          value={row.employee || row.supplierCode || row.supplierName || ""}
          readOnly={page.isReadonly}
          options={employeeOptions}
          placeholder="Select Employee Name"
          searchPlaceholder="Search Employee Name"
          onOpen={onEmployeeLookupOpen}
          onSearchChange={onEmployeeSearchChange}
          onChange={(value) => {
            const selectedEmployee = employeeOptions.find(
              (option) => option.value === value || option.name === value || option.label === value,
            );
            const employeeName = selectedEmployee?.name ?? String(value);
            page.updateEntry(row.id, {
              employee: employeeName,
            });
          }}
        />
      ),
    },
    amount: {
      header: columnLabels.amount,
      id: "amount",
      width: columnWidths.amount,
      widthClassName: "w-auto",
      renderCell: (row, _index, context) => (
        <ModuleDataEntryMoneyCell
          id={context.fieldId}
          name={context.fieldName}
          value={row.amount}
          readOnly={page.isReadonly}
          placeholder="0.00"
          onChange={(value) => {
            page.updateEntry(row.id, {
              amount: value,
              disburseAmount: value,
              netAmount: value,
            });
          }}
        />
      ),
    },
  };
}

export function createPettyCashReplenishmentAccountingColumns({
  canAddSupplierName,
  columnLabels,
  columnWidths,
  isReadonly = false,
  onOpenSupplierDrawer,
  onSupplierLookupOpen,
  onSupplierSearchChange,
  onUpdateEntry,
  supplierOptions = [],
}: PettyCashReplenishmentAccountingEntryColumnsParams): Record<
  PettyCashReplenishmentAccountingColumnId,
  ModuleDataEntryColumn<PettyCashReplenishmentAccountingEntry>
> {
  return {
    pettyCashNo: {
      header: columnLabels.pettyCashNo,
      id: "pettyCashNo",
      width: columnWidths.pettyCashNo,
      widthClassName: "w-auto",
      renderCell: (row) => <ModuleDataEntryReadonlyCell value={row.pettyCashNo} />,
    },
    date: {
      header: columnLabels.date,
      id: "date",
      width: columnWidths.date,
      widthClassName: "w-auto",
      renderCell: (row, _index, context) => (
        <ModuleDataEntryInputCell
          id={context.fieldId}
          name={context.fieldName}
          type="date"
          value={row.date}
          readOnly={isReadonly}
          placeholder="Select Date"
          onChange={(value) => onUpdateEntry?.(row.id, { date: value })}
        />
      ),
    },
    supplierName: {
      header: columnLabels.supplierName,
      id: "supplierName",
      width: columnWidths.supplierName,
      widthClassName: "w-auto",
      renderCell: (row, _index, context) => (
        <ModuleDataEntryDropdownCell
          id={context.fieldId}
          name={context.fieldName}
          value={row.supplierCode || row.supplierName || ""}
          readOnly={isReadonly}
          options={supplierOptions}
          placeholder="Select Supplier Name"
          searchPlaceholder="Search Supplier Name"
          addAction={
            !isReadonly && canAddSupplierName && onOpenSupplierDrawer
              ? { label: "Add Supplier Name", onClick: () => onOpenSupplierDrawer(row.id) }
              : undefined
          }
          onOpen={onSupplierLookupOpen}
          onSearchChange={onSupplierSearchChange}
          onChange={(value) => {
            const selectedSupplier = supplierOptions.find(
              (option) => option.value === value || option.name === value || option.label === value,
            );
            const supplierName = selectedSupplier?.name ?? String(value);
            const supplierCode = String(selectedSupplier?.label ?? selectedSupplier?.value ?? "");
            onUpdateEntry?.(row.id, {
              supplierName,
      renderCell: (row, _index, context) => (
        <ModuleDataEntryRemarksCell
          inputId={context.fieldId}
          inputName={context.fieldName}
          isReadonly={isReadonly}
          dialogTitle="Particular"
          value={row.particulars ?? row.remarks ?? ""}
          textareaId={`${context.fieldId}-dialog`}
          onChange={(value) => onUpdateEntry?.(row.id, { particulars: value, remarks: value })}
        />
      ),
    },
    accountCode: {
      header: columnLabels.accountCode,
      id: "accountCode",
      width: columnWidths.accountCode,
      widthClassName: "w-auto",
      renderCell: (row) => <ModuleDataEntryReadonlyCell value={row.accountCode} />,
    },
    accountTitle: {
      header: columnLabels.accountTitle,
      id: "accountTitle",
      width: columnWidths.accountTitle,
      widthClassName: "w-auto",
      renderCell: (row) => <ModuleDataEntryReadonlyCell value={row.accountTitle} />,
    },
    debit: {
      header: columnLabels.debit,
      id: "debit",
      width: columnWidths.debit,
      widthClassName: "w-auto",
      renderCell: (row) => <ModuleDataEntryReadonlyCell align="right" value={row.debit} />,
    },
    credit: {
      header: columnLabels.credit,
      id: "credit",
      width: columnWidths.credit,
      widthClassName: "w-auto",
      renderCell: (row) => <ModuleDataEntryReadonlyCell align="right" value={row.credit} />,
    },
    responsibilityCenterCode: {
      header: columnLabels.responsibilityCenterCode,
      id: "responsibilityCenterCode",
      width: columnWidths.responsibilityCenterCode,
      widthClassName: "w-auto",
      renderCell: (row) => <ModuleDataEntryReadonlyCell value={row.responsibilityCenterCode} />,
    },
    responsibilityCenter: {
      header: columnLabels.responsibilityCenter,
      id: "responsibilityCenter",
      width: columnWidths.responsibilityCenter,
      widthClassName: "w-auto",
      renderCell: (row) => <ModuleDataEntryReadonlyCell value={row.responsibilityCenter} />,
    },
  };
}
