import {
  calculatePettyCashVoucherItemTaxFields,
  getPettyCashVoucherSupplierAutoFill,
  PettyCashVoucherCashAccountCode,
  PettyCashVoucherCashAccountTitle,
} from "@/app/src/data/modules/cash-disbursement/petty-cash-voucher/PettyCashVoucherData";
import type {
  PettyCashVoucherAccountingColumnId,
  PettyCashVoucherAccountingEntry,
  PettyCashVoucherItem,
  PettyCashVoucherItemColumnsParams,
  PettyCashVoucherItemColumnId,
} from "@/app/src/types/modules/cash-disbursement/petty-cash-voucher/PettyCashVoucherTypes";
import type { AppAdvancedDropdownOption } from "@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes";
import type { ModuleDataEntryColumn } from "@/app/src/types/shared/module/module-data-entry/DataEntryTypes";
import { ModuleDataEntryDropdownCell } from "@/app/src/ui/shared/module/module-data-entry/ModuleDataEntryDropdownCell";
import { ModuleDataEntryInputCell } from "@/app/src/ui/shared/module/module-data-entry/ModuleDataEntryInputCell";
import { ModuleDataEntryMoneyCell } from "@/app/src/ui/shared/module/module-data-entry/ModuleDataEntryMoneyCell";
import { ModuleDataEntryReadonlyCell } from "@/app/src/ui/shared/module/module-data-entry/ModuleDataEntryReadonlyCell";
import { ModuleDataEntryRemarksCell } from "@/app/src/ui/shared/module/module-data-entry/ModuleDataEntryRemarksCell";
import { parseAmount } from "@/app/src/utils/number.util";

export function createPettyCashVoucherItemColumns({
  canAddDisbursementType,
  canAddResponsibilityCenter,
  canAddSupplier,
  columnLabels,
  columnWidths,
  disbursementTypeOptions,
  ewtOptions,
  hasItemErrors,
  isReadonly,
  onDisbursementTypeLookupOpen,
  onDisbursementTypeSearchChange,
  onOpenDisbursementTypeDrawer,
  onOpenResponsibilityCenterDrawer,
  onOpenSupplierDrawer,
  onResponsibilityCenterLookupOpen,
  onResponsibilityCenterSearchChange,
  onSupplierLookupOpen,
  onSupplierSearchChange,
  onTaxLookupOpen,
  responsibilityCenterOptions,
  supplierOptions,
  taxCodes,
  updateItem,
  vatOptions,
}: PettyCashVoucherItemColumnsParams): Record<PettyCashVoucherItemColumnId, ModuleDataEntryColumn<PettyCashVoucherItem>> {
  const text = (id: PettyCashVoucherItemColumnId, type: "text" | "date" = "text"): ModuleDataEntryColumn<PettyCashVoucherItem> => ({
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
        readOnly={isReadonly}
        placeholder={`Enter ${columnLabels[id]}`}
        onChange={(value) => updateItem(row.id, { [id]: value })}
      />
    ),
  });

  const money = (
    id: PettyCashVoucherItemColumnId,
    onChange?: (row: PettyCashVoucherItem, value: string) => void,
  ): ModuleDataEntryColumn<PettyCashVoucherItem> => ({
    header: columnLabels[id],
    id,
    width: columnWidths[id],
    widthClassName: "w-auto",
    renderCell: (row, _index, context) => (
      <ModuleDataEntryMoneyCell
        id={context.fieldId}
        name={context.fieldName}
        value={row[id]}
        readOnly={isReadonly}
        placeholder="0.00"
        isInvalid={hasItemErrors && id === "amount" && (parseAmount(String(row[id])) ?? 0) <= 0}
        title={
          hasItemErrors && id === "amount" && (parseAmount(String(row[id])) ?? 0) <= 0 ? "Amount must be greater than zero." : undefined
        }
        onChange={(value) => (onChange ? onChange(row, value) : updateItem(row.id, { [id]: value }))}
      />
    ),
  });

  const dropdown = (
    id: PettyCashVoucherItemColumnId,
    options: AppAdvancedDropdownOption[],
  ): ModuleDataEntryColumn<PettyCashVoucherItem> => ({
    header: columnLabels[id],
    id,
    width: columnWidths[id],
    widthClassName: "w-auto",
    renderCell: (row, _index, context) => (
      <ModuleDataEntryDropdownCell
        id={context.fieldId}
        name={context.fieldName}
        value={String(row[id])}
        readOnly={isReadonly}
        options={options}
        placeholder={`Select ${columnLabels[id]}`}
        searchPlaceholder={`Search ${columnLabels[id]}`}
        onChange={(value) => updateItem(row.id, { [id]: value })}
      />
    ),
  });

  const calculatedMoney = (id: PettyCashVoucherItemColumnId): ModuleDataEntryColumn<PettyCashVoucherItem> => ({
    header: columnLabels[id],
    id,
    width: columnWidths[id],
    widthClassName: "w-auto",
    renderCell: (row) => <ModuleDataEntryReadonlyCell align="right" value={String(row[id] ?? "")} />,
  });

  return {
    disbursementType: {
      ...dropdown("disbursementType", disbursementTypeOptions),
      renderCell: (row, _index, context) => (
        <ModuleDataEntryDropdownCell
          id={context.fieldId}
          name={context.fieldName}
          value={row.disbursementType || row.type}
          readOnly={isReadonly}
          options={disbursementTypeOptions}
          placeholder="Select Disbursement Type"
          searchPlaceholder="Search Disbursement Type"
          isInvalid={hasItemErrors && !row.disbursementType.trim()}
          title={hasItemErrors && !row.disbursementType.trim() ? "Disbursement Type is required." : undefined}
          addAction={
            !isReadonly && canAddDisbursementType && onOpenDisbursementTypeDrawer
              ? { label: "Add Disbursement Type", onClick: () => onOpenDisbursementTypeDrawer(row.id) }
              : undefined
          }
          onOpen={onDisbursementTypeLookupOpen}
          onSearchChange={onDisbursementTypeSearchChange}
          onChange={(value) => {
            const selectedOption = disbursementTypeOptions.find((opt) => opt.value === value || opt.name === value || opt.label === value);
            updateItem(row.id, {
              disbursementType: value,
              disbursementTypeId: String(selectedOption?.id ?? ""),
              type: value,
              accountCode: (selectedOption?.accountCode as string) || selectedOption?.label || row.accountCode || "",
              accountTitle: (selectedOption?.accountTitle as string) || selectedOption?.description || row.accountTitle || "",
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
          dialogTitle="Particulars"
          placeholder="Enter Particulars"
          value={row.particulars}
          textareaId={`${context.fieldId}-dialog`}
          onChange={(value) => updateItem(row.id, { particulars: value })}
        />
      ),
    },
    amount: money("amount", (row, value) =>
      updateItem(row.id, {
        amount: value,
        ...calculatePettyCashVoucherItemTaxFields(value, row.vatType, row.ewtCode, taxCodes),
      }),
    ),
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
          readOnly={isReadonly}
          options={supplierOptions}
          placeholder="Select Supplier/Payee"
          searchPlaceholder="Search Supplier/Payee"
          isInvalid={hasItemErrors && !row.supplierName.trim()}
          title={hasItemErrors && !row.supplierName.trim() ? "Supplier/Payee is required." : undefined}
          addAction={
            !isReadonly && canAddSupplier && onOpenSupplierDrawer
              ? { label: "Add Supplier/Payee", onClick: () => onOpenSupplierDrawer(row.id) }
              : undefined
          }
          onOpen={onSupplierLookupOpen}
          onSearchChange={onSupplierSearchChange}
          onChange={(value) => {
            const selectedSupplier = supplierOptions.find(
              (option) => option.value === value || option.name === value || option.label === value,
            );
            const autoFill = getPettyCashVoucherSupplierAutoFill(selectedSupplier, row, {
              responsibilityCenters: responsibilityCenterOptions,
              vatOptions,
              ewtOptions,
              taxCodes,
            });
            updateItem(row.id, autoFill);
          }}
        />
      ),
    },
    supplierCode: {
      header: columnLabels.supplierCode,
      id: "supplierCode",
      width: columnWidths.supplierCode,
      widthClassName: "w-auto",
      renderCell: (row) => <ModuleDataEntryReadonlyCell value={row.supplierCode} />,
    },
    vatType: {
      ...dropdown("vatType", vatOptions),
      renderCell: (row, _index, context) => (
        <ModuleDataEntryDropdownCell
          id={context.fieldId}
          name={context.fieldName}
          value={row.vatType}
          readOnly={isReadonly}
          options={vatOptions}
          placeholder="Select VAT Type"
          searchPlaceholder="Search VAT Type"
          onOpen={onTaxLookupOpen}
          onChange={(value) =>
            updateItem(row.id, {
              vatType: value,
              vatTypeId:
                taxCodes.find((taxCode) => {
                  const transactionType = taxCode.transactionType.trim().toLowerCase();
                  return (
                    taxCode.taxCode === value &&
                    taxCode.taxType.toUpperCase() === "INPUT VAT" &&
                    (!transactionType ||
                      transactionType === "purchases" ||
                      transactionType.includes("purchase") ||
                      transactionType.includes("disbursement"))
                  );
                })?.id ?? "",
              ...calculatePettyCashVoucherItemTaxFields(row.amount, value, row.ewtCode, taxCodes),
            })
          }
        />
      ),
    },
    vatPercent: calculatedMoney("vatPercent"),
    netAmount: calculatedMoney("netAmount"),
    vatAmount: calculatedMoney("vatAmount"),
    date: text("date", "date"),
    ewtCode: {
      ...dropdown("ewtCode", ewtOptions),
      renderCell: (row, _index, context) => (
        <ModuleDataEntryDropdownCell
          id={context.fieldId}
          name={context.fieldName}
          value={row.ewtCode}
          readOnly={isReadonly}
          options={ewtOptions}
          optionViewToggle
          placeholder="Select ATC"
          searchPlaceholder="Search ATC name, code, rate, or description"
          onOpen={onTaxLookupOpen}
          onChange={(value) =>
            updateItem(row.id, {
              ewtCode: value,
              ewtTaxId:
                taxCodes.find((taxCode) => {
                  const taxType = taxCode.taxType.trim().toUpperCase();
                  const transactionType = taxCode.transactionType.trim().toLowerCase();
                  return (
                    (taxCode.officialAtcCode || taxCode.taxCode) === value &&
                    (taxType === "EWT" || taxType === "CWT" || taxType.includes("WITHHOLDING") || taxType.includes("WT")) &&
                    (!transactionType ||
                      transactionType === "purchases" ||
                      transactionType.includes("purchase") ||
                      transactionType.includes("disbursement"))
                  );
                })?.id ?? "",
              ...calculatePettyCashVoucherItemTaxFields(row.amount, row.vatType, value, taxCodes),
            })
          }
        />
      ),
    },
    ewtPercent: calculatedMoney("ewtPercent"),
    ewtAmount: calculatedMoney("ewtAmount"),
    disburseAmount: calculatedMoney("disburseAmount"),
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
            const selectedCenter = responsibilityCenterOptions.find((option) => option.value === value);
            updateItem(row.id, {
              responsibilityCenterCode: String(selectedCenter?.value ?? ""),
              responsibilityCenterName: selectedCenter?.name ?? "",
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
      renderCell: (row) => <ModuleDataEntryReadonlyCell value={row.responsibilityCenterCode} />,
    },
    type: text("type"),
  };
}

export function createPettyCashVoucherAccountingColumns(
  labels: Record<PettyCashVoucherAccountingColumnId, string>,
  widths: Record<PettyCashVoucherAccountingColumnId, number>,
): Record<PettyCashVoucherAccountingColumnId, ModuleDataEntryColumn<PettyCashVoucherAccountingEntry>> {
  const column = (id: PettyCashVoucherAccountingColumnId): ModuleDataEntryColumn<PettyCashVoucherAccountingEntry> => ({
    header: labels[id],
    id,
    width: widths[id],
    widthClassName: "w-auto",
    renderCell: (row) => (
      <ModuleDataEntryReadonlyCell
        align={id === "debit" || id === "credit" ? "right" : "left"}
        value={
          (id === "debit" || id === "credit") && Number(row[id]) === 0
            ? ""
            : id === "accountCode" &&
                (row.accountCode === PettyCashVoucherCashAccountCode ||
                  row.accountTitle.trim().toLowerCase() === PettyCashVoucherCashAccountTitle.toLowerCase() ||
                  row.accountTitle.trim().toLowerCase() === "cash on hand")
              ? ""
            : (row[id] ?? "")
        }
      />
    ),
  });

  return {
    accountCode: column("accountCode"),
    accountTitle: column("accountTitle"),
    debit: column("debit"),
    credit: column("credit"),
    partyCode: column("partyCode"),
    partyName: column("partyName"),
    particulars: {
      ...column("particulars"),
      renderCell: (row, _index, context) => (
        <ModuleDataEntryRemarksCell
          inputId={context.fieldId}
          inputName={context.fieldName}
          isReadonly
          dialogTitle="Particulars"
          placeholder="Enter Particulars"
          value={row.particulars}
          textareaId={`${context.fieldId}-dialog`}
          onChange={() => undefined}
        />
      ),
    },
  };
}
