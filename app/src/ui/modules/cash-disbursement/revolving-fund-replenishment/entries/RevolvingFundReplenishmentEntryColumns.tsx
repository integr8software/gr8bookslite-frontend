import type {
  RevolvingFundReplenishmentAccountingEntryColumnsParams,
  RevolvingFundReplenishmentAccountingColumnId,
  RevolvingFundReplenishmentAccountingEntry,
  RevolvingFundReplenishmentDetailEntryColumnsParams,
  RevolvingFundReplenishmentEntry,
  RevolvingFundReplenishmentEntryColumnId,
} from "@/app/src/types/modules/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentTypes";
import type { ModuleDataEntryColumn } from "@/app/src/ui/shared/module/module-data-entry/ModuleDataEntry";
import { ModuleDataEntryDropdownCell } from "@/app/src/ui/shared/module/module-data-entry/ModuleDataEntryDropdownCell";
import { ModuleDataEntryInputCell } from "@/app/src/ui/shared/module/module-data-entry/ModuleDataEntryInputCell";
import { ModuleDataEntryMoneyCell } from "@/app/src/ui/shared/module/module-data-entry/ModuleDataEntryMoneyCell";
import { ModuleDataEntryReadonlyCell } from "@/app/src/ui/shared/module/module-data-entry/ModuleDataEntryReadonlyCell";
import { ModuleDataEntryRemarksCell } from "@/app/src/ui/shared/module/module-data-entry/ModuleDataEntryRemarksCell";

export function createRevolvingFundReplenishmentLineColumns({
  canAddResponsibilityCenter,
  columnLabels,
  columnWidths,
  employeeOptions = [],
  onEmployeeLookupOpen,
  onEmployeeSearchChange,
  onOpenResponsibilityCenterDrawer,
  onResponsibilityCenterLookupOpen,
  onResponsibilityCenterSearchChange,
  page,
  responsibilityCenterOptions = [],
}: RevolvingFundReplenishmentDetailEntryColumnsParams): Record<
  RevolvingFundReplenishmentEntryColumnId,
  ModuleDataEntryColumn<RevolvingFundReplenishmentEntry>
> {
  return {
    revolvingFundNo: {
      header: columnLabels.revolvingFundNo,
      id: "revolvingFundNo",
      width: columnWidths.revolvingFundNo,
      widthClassName: "w-auto",
      renderCell: (row) => <ModuleDataEntryReadonlyCell value={row.revolvingFundNo} />,
    },
    revolvingFundDate: {
      header: columnLabels.revolvingFundDate,
      id: "revolvingFundDate",
      width: columnWidths.revolvingFundDate,
      widthClassName: "w-auto",
      renderCell: (row, _index, context) => (
        <ModuleDataEntryInputCell
          id={context.fieldId}
          name={context.fieldName}
          type="date"
          value={row.revolvingFundDate}
          readOnly={page.isReadonly}
          placeholder="Select Date"
          onChange={(value) => page.updateEntry(row.id, { revolvingFundDate: value })}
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
          readOnly={true}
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
          readOnly={page.isReadonly}
          options={responsibilityCenterOptions}
          placeholder="Select Responsibility Center"
          searchPlaceholder="Search Responsibility Center"
          addAction={
            !page.isReadonly && canAddResponsibilityCenter && onOpenResponsibilityCenterDrawer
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

export function createRevolvingFundReplenishmentAccountingColumns({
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
}: RevolvingFundReplenishmentAccountingEntryColumnsParams): Record<
  RevolvingFundReplenishmentAccountingColumnId,
  ModuleDataEntryColumn<RevolvingFundReplenishmentAccountingEntry>
> {
  return {
    revolvingFundNo: {
      header: columnLabels.revolvingFundNo,
      id: "revolvingFundNo",
      width: columnWidths.revolvingFundNo,
      widthClassName: "w-auto",
      renderCell: (row) => <ModuleDataEntryReadonlyCell value={row.revolvingFundNo} />,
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
