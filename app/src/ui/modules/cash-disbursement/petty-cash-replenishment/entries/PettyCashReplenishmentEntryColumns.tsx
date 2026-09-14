import type {
  PettyCashReplenishmentAccountingEntryColumnsParams,
  PettyCashReplenishmentAccountingColumnId,
  PettyCashReplenishmentAccountingEntry,
  PettyCashReplenishmentDetailEntryColumnsParams,
  PettyCashReplenishmentEntry,
  PettyCashReplenishmentEntryColumnId,
} from "@/app/src/types/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentTypes";
import { calculatePettyCashReplenishmentEntryTaxFields } from "@/app/src/data/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentData";
import type { ModuleDataEntryColumn } from "@/app/src/ui/shared/module/module-data-entry/ModuleDataEntry";
import { ModuleDataEntryDropdownCell } from "@/app/src/ui/shared/module/module-data-entry/ModuleDataEntryDropdownCell";
import { ModuleDataEntryInputCell } from "@/app/src/ui/shared/module/module-data-entry/ModuleDataEntryInputCell";
import { ModuleDataEntryMoneyCell } from "@/app/src/ui/shared/module/module-data-entry/ModuleDataEntryMoneyCell";
import { ModuleDataEntryReadonlyCell } from "@/app/src/ui/shared/module/module-data-entry/ModuleDataEntryReadonlyCell";
import { ModuleDataEntryRemarksCell } from "@/app/src/ui/shared/module/module-data-entry/ModuleDataEntryRemarksCell";
import type { AppAdvancedDropdownOption } from "@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes";

export function createPettyCashReplenishmentLineColumns({
  columnLabels,
  columnWidths,
  disbursementTypeOptions = [],
  ewtOptions = [],
  onOpenResponsibilityCenterDrawer,
  onOpenSupplierDrawer,
  page,
  responsibilityCenterOptions = [],
  supplierOptions = [],
  taxCodes = [],
  vatOptions = [],
}: PettyCashReplenishmentDetailEntryColumnsParams): Record<
  PettyCashReplenishmentEntryColumnId,
  ModuleDataEntryColumn<PettyCashReplenishmentEntry>
> {
  const text = (
    id: PettyCashReplenishmentEntryColumnId,
    type: "text" | "date" = "text",
  ): ModuleDataEntryColumn<PettyCashReplenishmentEntry> => ({
    header: columnLabels[id],
    id,
    width: columnWidths[id],
    widthClassName: "w-auto",
    renderCell: (row, _index, context) => (
      <ModuleDataEntryInputCell
        id={context.fieldId}
        name={context.fieldName}
        type={type}
        value={String(row[id])}
        readOnly={page.isReadonly}
        placeholder={`Enter ${columnLabels[id]}`}
        onChange={(value) => page.updateEntry(row.id, { [id]: value })}
      />
    ),
  });

  const dropdown = (
    id: "vatType" | "ewtCode",
    options: AppAdvancedDropdownOption[],
  ): ModuleDataEntryColumn<PettyCashReplenishmentEntry> => ({
    header: columnLabels[id],
    id,
    width: columnWidths[id],
    widthClassName: "w-auto",
    renderCell: (row, _index, context) => (
      <ModuleDataEntryDropdownCell
        id={context.fieldId}
        name={context.fieldName}
        value={row[id]}
        readOnly={page.isReadonly}
        options={options}
        optionViewToggle={id === "ewtCode"}
        placeholder={`Select ${columnLabels[id]}`}
        searchPlaceholder={id === "ewtCode" ? "Search tax name, code, rate, or description" : `Search ${columnLabels[id]}`}
        onChange={(value) => {
          const vatType = id === "vatType" ? value : row.vatType;
          const ewtCode = id === "ewtCode" ? value : row.ewtCode;
          page.updateEntry(row.id, {
            [id]: value,
            ...calculatePettyCashReplenishmentEntryTaxFields(row.amount, vatType, ewtCode, taxCodes),
          });
        }}
      />
    ),
  });

  const calculatedMoney = (
    id: "netAmount" | "vatPercent" | "vatAmount" | "ewtPercent" | "ewtAmount" | "disburseAmount",
  ): ModuleDataEntryColumn<PettyCashReplenishmentEntry> => ({
    header: columnLabels[id],
    id,
    width: columnWidths[id],
    widthClassName: "w-auto",
    renderCell: (row) => <ModuleDataEntryReadonlyCell align="right" value={row[id]} />,
  });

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
          readOnly
          placeholder="Petty Cash Voucher No"
        />
      ),
    },
    pettyCashDate: text("pettyCashDate", "date"),
    supplierCode: {
      header: columnLabels.supplierCode,
      id: "supplierCode",
      width: columnWidths.supplierCode,
      widthClassName: "w-auto",
      renderCell: (row) => <ModuleDataEntryReadonlyCell value={row.supplierCode} />,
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
          value={row.supplierCode || row.supplierName}
          readOnly={page.isReadonly}
          options={supplierOptions}
          placeholder="Select Employee Name"
          searchPlaceholder="Search Employee Name"
          addAction={
            !page.isReadonly && onOpenSupplierDrawer
              ? { label: "Add Employee Name", onClick: () => onOpenSupplierDrawer(row.id) }
              : undefined
          }
          onChange={(value) => {
            const selectedSupplier = supplierOptions.find(
              (option) => option.value === value || option.name === value || option.label === value,
            );
            const vatType = getDefaultVatType(selectedSupplier, row.vatType, vatOptions);
            const ewtCode = getDefaultEwtCode(selectedSupplier, row.ewtCode, ewtOptions);
            page.updateEntry(row.id, {
              supplierCode: String(selectedSupplier?.label ?? selectedSupplier?.value ?? ""),
              supplierName: selectedSupplier?.name ?? String(value),
              vatType,
              ewtCode,
              ...calculatePettyCashReplenishmentEntryTaxFields(row.amount, vatType, ewtCode, taxCodes),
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
          isReadonly={page.isReadonly}
          dialogTitle="Particulars"
          value={row.particulars ?? row.remarks ?? ""}
          textareaId={`${context.fieldId}-dialog`}
          onChange={(value) => page.updateEntry(row.id, { particulars: value, remarks: value })}
        />
      ),
    },
    disbursementType: {
      header: columnLabels.disbursementType,
      id: "disbursementType",
      width: columnWidths.disbursementType,
      widthClassName: "w-auto",
      renderCell: (row, _index, context) => (
        <ModuleDataEntryDropdownCell
          id={context.fieldId}
          name={context.fieldName}
          value={row.disbursementType ?? ""}
          readOnly={page.isReadonly}
          options={disbursementTypeOptions}
          placeholder="Disbursement Type"
          searchPlaceholder="Search Disbursement Type"
          onChange={(value) => page.updateEntry(row.id, { disbursementType: String(value) })}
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
              ...calculatePettyCashReplenishmentEntryTaxFields(value, row.vatType, row.ewtCode, taxCodes),
            });
          }}
        />
      ),
    },
    vatType: dropdown("vatType", vatOptions),
    vatPercent: calculatedMoney("vatPercent"),
    netAmount: calculatedMoney("netAmount"),
    vatAmount: calculatedMoney("vatAmount"),
    ewtCode: dropdown("ewtCode", ewtOptions),
    ewtPercent: calculatedMoney("ewtPercent"),
    ewtAmount: calculatedMoney("ewtAmount"),
    disburseAmount: calculatedMoney("disburseAmount"),
    responsibilityCenterCode: {
      header: columnLabels.responsibilityCenterCode,
      id: "responsibilityCenterCode",
      width: columnWidths.responsibilityCenterCode,
      widthClassName: "w-auto",
      renderCell: (row) => <ModuleDataEntryReadonlyCell value={row.responsibilityCenterCode} />,
    },
    responsibilityCenterName: {
      header: columnLabels.responsibilityCenterName,
      id: "responsibilityCenterName",
      width: columnWidths.responsibilityCenterName,
      widthClassName: "w-auto",
      renderCell: (row, _index, context) => (
        <ModuleDataEntryDropdownCell
          id={context.fieldId}
          name={context.fieldName}
          value={row.responsibilityCenterCode}
          readOnly={page.isReadonly}
          options={responsibilityCenterOptions}
          placeholder="Select Responsibility Center"
          searchPlaceholder="Search Responsibility Center"
          addAction={
            !page.isReadonly && onOpenResponsibilityCenterDrawer
              ? { label: "Add Responsibility Center", onClick: () => onOpenResponsibilityCenterDrawer(row.id) }
              : undefined
          }
          onChange={(value) => {
            const selectedCenter = responsibilityCenterOptions.find(
              (option) => option.value === value,
            );
            page.updateEntry(row.id, {
              responsibilityCenterCode: String(selectedCenter?.value ?? ""),
              responsibilityCenterName: selectedCenter?.name ?? "",
            });
          }}
        />
      ),
    },
  };
}

function getDefaultVatType(
  option: AppAdvancedDropdownOption | undefined,
  fallback: string,
  vatOptions: AppAdvancedDropdownOption[],
) {
  const taxOption = option as (AppAdvancedDropdownOption & {
    defaultPurchaseInputVatTaxSourceKey?: string;
    vatCode?: string;
    vatType?: string;
  }) | undefined;
  const rawValue = taxOption?.vatType || taxOption?.vatCode || taxOption?.defaultPurchaseInputVatTaxSourceKey || "";
  const normalized = rawValue.toLowerCase();
  const matchedOption = vatOptions.find(
    (vatOption) =>
      vatOption.value.toLowerCase() === normalized ||
      vatOption.name.toLowerCase() === normalized ||
      (normalized.includes("12") && vatOption.value.toLowerCase().includes("12")) ||
      (normalized.includes("zero") && vatOption.value.toLowerCase().includes("zero")) ||
      (normalized.includes("exempt") && vatOption.value.toLowerCase().includes("exempt")),
  );

  return matchedOption?.value ?? fallback;
}

function getDefaultEwtCode(
  option: AppAdvancedDropdownOption | undefined,
  fallback: string,
  ewtOptions: AppAdvancedDropdownOption[],
) {
  const taxOption = option as (AppAdvancedDropdownOption & {
    defaultPurchaseEwtTaxSourceKey?: string;
    ewtCode?: string;
  }) | undefined;
  const rawValue = taxOption?.ewtCode || taxOption?.defaultPurchaseEwtTaxSourceKey || "";
  const normalized = rawValue.toLowerCase();
  const matchedOption = ewtOptions.find(
    (ewtOption) =>
      ewtOption.value.toLowerCase() === normalized ||
      ewtOption.name.toLowerCase() === normalized ||
      ewtOption.name.toLowerCase().startsWith(`${normalized} `),
  );

  return matchedOption?.value ?? fallback;
}

export function createPettyCashReplenishmentAccountingColumns({
  columnLabels,
  columnWidths,
  employeeOptions = [],
  isReadonly = false,
  onUpdateEntry,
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
    employeeCode: {
      header: columnLabels.employeeCode,
      id: "employeeCode",
      width: columnWidths.employeeCode,
      widthClassName: "w-auto",
      renderCell: (row) => <ModuleDataEntryReadonlyCell value={row.employeeCode} />,
    },
    employeeName: {
      header: columnLabels.employeeName,
      id: "employeeName",
      width: columnWidths.employeeName,
      widthClassName: "w-auto",
      renderCell: (row, _index, context) => (
        <ModuleDataEntryDropdownCell
          id={context.fieldId}
          name={context.fieldName}
          value={row.employeeCode || row.employeeName}
          readOnly={isReadonly}
          options={employeeOptions}
          placeholder="Select Employee Name"
          searchPlaceholder="Search Employee Name"
          onChange={(value) => {
            const selectedEmployee = employeeOptions.find(
              (option) => option.value === value || option.name === value || option.label === value,
            );
            onUpdateEntry?.(row.id, {
              employeeCode: String(selectedEmployee?.label ?? selectedEmployee?.value ?? ""),
              employeeName: selectedEmployee?.name ?? String(value),
            });
          }}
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
          dialogTitle="Particulars"
          value={row.particulars ?? row.remarks ?? ""}
          textareaId={`${context.fieldId}-dialog`}
          onChange={(value) => onUpdateEntry?.(row.id, { particulars: value, remarks: value })}
        />
      ),
    },
  };
}
