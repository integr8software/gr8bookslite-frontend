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
  onResponsibilityCenterLookupOpen,
  onResponsibilityCenterSearchChange,
  page,
  responsibilityCenterOptions = [],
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
      renderCell: (row) => <ModuleDataEntryReadonlyCell value={row.pettyCashNo} />,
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
    employeeCode: {
      header: columnLabels.employeeCode,
      id: "employeeCode",
      width: columnWidths.employeeCode,
      widthClassName: "w-auto",
      renderCell: (row) => <ModuleDataEntryReadonlyCell value={row.employeeCode ?? row.supplierCode ?? ""} />,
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
          value={row.employee || row.employeeCode || row.supplierName || ""}
          readOnly={true}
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
            const employeeCode = String(selectedEmployee?.label ?? selectedEmployee?.value ?? "");
            page.updateEntry(row.id, {
              employee: employeeName,
              employeeCode,
            });
          }}
        />
      ),
    },
    grossAmount: {
      header: columnLabels.grossAmount,
      id: "grossAmount",
      width: columnWidths.grossAmount,
      widthClassName: "w-auto",
      renderCell: (row, _index, context) => (
        <ModuleDataEntryMoneyCell
          id={context.fieldId}
          name={context.fieldName}
          value={row.amount}
          readOnly={true}
          placeholder="0.00"
          onChange={(value) => {
            page.updateEntry(row.id, {
              amount: value,
            });
          }}
        />
      ),
    },
    netAmount: {
      header: columnLabels.netAmount,
      id: "netAmount",
      width: columnWidths.netAmount,
      widthClassName: "w-auto",
      renderCell: (row, _index, context) => <ModuleDataEntryMoneyCell id={context.fieldId} name={context.fieldName} value={row.netAmount ?? "0.00"} readOnly placeholder="0.00" onChange={() => undefined} />,
    },
    vatAmount: {
      header: columnLabels.vatAmount,
      id: "vatAmount",
      width: columnWidths.vatAmount,
      widthClassName: "w-auto",
      renderCell: (row, _index, context) => <ModuleDataEntryMoneyCell id={context.fieldId} name={context.fieldName} value={row.vatAmount ?? "0.00"} readOnly placeholder="0.00" onChange={() => undefined} />,
    },
    ewtAmount: {
      header: columnLabels.ewtAmount,
      id: "ewtAmount",
      width: columnWidths.ewtAmount,
      widthClassName: "w-auto",
      renderCell: (row, _index, context) => <ModuleDataEntryMoneyCell id={context.fieldId} name={context.fieldName} value={row.ewtAmount ?? "0.00"} readOnly placeholder="0.00" onChange={() => undefined} />,
    },
    cashReleased: {
      header: columnLabels.cashReleased,
      id: "cashReleased",
      width: columnWidths.cashReleased,
      widthClassName: "w-auto",
      renderCell: (row, _index, context) => <ModuleDataEntryMoneyCell id={context.fieldId} name={context.fieldName} value={row.disburseAmount ?? "0.00"} readOnly placeholder="0.00" onChange={() => undefined} />,
    },
    responsibilityCenterCode: {
      header: columnLabels.responsibilityCenterCode,
      id: "responsibilityCenterCode",
      width: columnWidths.responsibilityCenterCode,
      widthClassName: "w-auto",
      renderCell: (row) => <ModuleDataEntryReadonlyCell value={row.responsibilityCenterCode ?? ""} />,
    },
    responsibilityCenter: {
      header: columnLabels.responsibilityCenter,
      id: "responsibilityCenter",
      width: columnWidths.responsibilityCenter,
      widthClassName: "w-auto",
      renderCell: (row, _index, context) => (
        <ModuleDataEntryDropdownCell
          id={context.fieldId}
          name={context.fieldName}
          value={row.responsibilityCenterCode || row.responsibilityCenter || row.responsibilityCenterName || ""}
          readOnly={true}
          options={responsibilityCenterOptions}
          placeholder="Select Responsibility Center"
          searchPlaceholder="Search Responsibility Center"
          onOpen={onResponsibilityCenterLookupOpen}
          onSearchChange={onResponsibilityCenterSearchChange}
          onChange={(value) => {
            const selectedCenter = responsibilityCenterOptions.find(
              (option) => option.value === value || option.label === value || option.name === value,
            );
            const code = String(selectedCenter?.label ?? selectedCenter?.value ?? value);
            const name = selectedCenter?.name ?? selectedCenter?.description ?? String(value);
            page.updateEntry(row.id, {
              responsibilityCenterCode: code,
              responsibilityCenter: name,
              responsibilityCenterName: name,
            });
          }}
        />
      ),
    },
  };
}

export function createPettyCashReplenishmentAccountingColumns({
  accountOptions = [],
  canAddResponsibilityCenter,
  canAddSupplierName,
  columnLabels,
  columnWidths,
  isReadonly = false,
  onOpenResponsibilityCenterDrawer,
  onOpenSupplierDrawer,
  onResponsibilityCenterLookupOpen,
  onResponsibilityCenterSearchChange,
  onSupplierLookupOpen,
  onSupplierSearchChange,
  onUpdateEntry,
  responsibilityCenterOptions = [],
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
    supplierCode: {
      header: columnLabels.supplierCode,
      id: "supplierCode",
      width: columnWidths.supplierCode,
      widthClassName: "w-auto",
      renderCell: (row, _index, context) => (
        <ModuleDataEntryInputCell
          id={context.fieldId}
          name={context.fieldName}
          value={row.supplierCode ?? ""}
          readOnly={isReadonly}
          placeholder="Supplier Code"
          onChange={(value) => onUpdateEntry?.(row.id, { supplierCode: value })}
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
              supplierCode,
            });
          }}
        />
      ),
    },
    particulars: {
      header: columnLabels.particulars,
      id: "particulars",
      width: columnWidths.particulars,
      widthClassName: "w-auto",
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
      renderCell: (row, _index, context) => (
        <ModuleDataEntryDropdownCell
          id={context.fieldId}
          name={context.fieldName}
          value={row.accountCode || ""}
          readOnly={isReadonly}
          options={accountOptions}
          optionViewToggle
          placeholder="Select Account Title"
          searchPlaceholder="Search Account Code or Title"
          onChange={(value) => {
            const selectedAccount = accountOptions.find((option) => option.value === value || option.label === value);
            const accountCode = String(selectedAccount?.value ?? selectedAccount?.label ?? value);
            const accountTitle = selectedAccount?.name ?? selectedAccount?.description ?? row.accountTitle;
            onUpdateEntry?.(row.id, {
              accountCode,
              accountTitle,
            });
          }}
        />
      ),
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
      renderCell: (row, _index, context) => (
        <ModuleDataEntryDropdownCell
          id={context.fieldId}
          name={context.fieldName}
          value={row.responsibilityCenterCode || row.responsibilityCenter || ""}
          readOnly={isReadonly}
          options={responsibilityCenterOptions}
          placeholder="Select Responsibility Center"
          searchPlaceholder="Search Responsibility Center"
          addAction={
            !isReadonly && canAddResponsibilityCenter && onOpenResponsibilityCenterDrawer
              ? { label: "Add Responsibility Center", onClick: () => onOpenResponsibilityCenterDrawer(row.id) }
              : undefined
          }
          onOpen={onResponsibilityCenterLookupOpen}
          onSearchChange={onResponsibilityCenterSearchChange}
          onChange={(value) => {
            const selectedCenter = responsibilityCenterOptions.find(
              (option) => option.value === value || option.label === value || option.name === value,
            );
            const code = String(selectedCenter?.label ?? selectedCenter?.value ?? value);
            const name = selectedCenter?.name ?? selectedCenter?.description ?? String(value);
            onUpdateEntry?.(row.id, {
              responsibilityCenterCode: code,
              responsibilityCenter: name,
            });
          }}
        />
      ),
    },
  };
}
