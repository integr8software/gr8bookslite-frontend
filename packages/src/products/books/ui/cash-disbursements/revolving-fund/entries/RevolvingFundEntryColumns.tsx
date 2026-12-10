import {
  calculateRevolvingFundItemTaxFields,
  formatRevolvingFundAmount,
  getRevolvingFundSupplierAutoFill,
  isRevolvingFundCashEntry,
} from "@gr8books/frontend/products/books/data/cash-disbursements/revolving-fund/RevolvingFundData";
import type {
  RevolvingFundAccountingColumnId,
  RevolvingFundAccountingEntry,
  RevolvingFundItem,
  RevolvingFundItemColumnsParams,
  RevolvingFundItemColumnId,
} from "@gr8books/frontend/products/books/types/cash-disbursements/revolving-fund/RevolvingFundTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import type { ModuleDataEntryColumn } from "@gr8books/frontend/products/books/types/editable-entry-tables/DataEntryTypes";
import { ModuleDataEntryDropdownCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryDropdownCell";
import { ModuleDataEntryInputCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryInputCell";
import { ModuleDataEntryMoneyCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryMoneyCell";
import { ModuleDataEntryReadonlyCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryReadonlyCell";
import { ModuleDataEntryRemarksCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryRemarksCell";
import { parseAmount } from "@gr8books/frontend/shared/utils/number.util";
import { AtcTreatmentSelectionOptions, findUniquePurchaseInputVatTaxId } from "@gr8books/frontend/shared/data/tax/TaxData";

export function createRevolvingFundItemColumns({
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
}: RevolvingFundItemColumnsParams): Record<RevolvingFundItemColumnId, ModuleDataEntryColumn<RevolvingFundItem>> {
  const text = (id: RevolvingFundItemColumnId, type: "text" | "date" = "text"): ModuleDataEntryColumn<RevolvingFundItem> => ({
    header: columnLabels[id],
    id,
    width: columnWidths[id],
    widthClassName: "w-auto",
    renderCell: (row, _index, context) => (
      <ModuleDataEntryInputCell formattedDate
        id={context.fieldId}
        name={context.fieldName}
        type={type}
        value={String(row[id])}
        readOnly={isReadonly}
        placeholder=""
        onChange={(value) => updateItem(row.id, { [id]: value })}
      />
    ),
  });

  const money = (
    id: RevolvingFundItemColumnId,
    onChange?: (row: RevolvingFundItem, value: string) => void,
  ): ModuleDataEntryColumn<RevolvingFundItem> => ({
    header: columnLabels[id],
    id,
    width: columnWidths[id],
    widthClassName: "w-auto",
    renderCell: (row, _index, context) => (
      <ModuleDataEntryMoneyCell
        id={context.fieldId}
        name={context.fieldName}
        value={row[id] ?? ""}
        readOnly={isReadonly}
        placeholder=""
        isInvalid={hasItemErrors && id === "amount" && (parseAmount(String(row[id])) ?? 0) <= 0}
        title={hasItemErrors && id === "amount" && (parseAmount(String(row[id])) ?? 0) <= 0 ? "Amount must be greater than zero." : undefined}
        onChange={(value) => (onChange ? onChange(row, value) : updateItem(row.id, { [id]: value }))}
      />
    ),
  });

  const dropdown = (
    id: RevolvingFundItemColumnId,
    options: AppAdvancedDropdownOption[],
  ): ModuleDataEntryColumn<RevolvingFundItem> => ({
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
        placeholder=""
        searchPlaceholder={`Search ${columnLabels[id]}`}
        onChange={(value) => updateItem(row.id, { [id]: value })}
      />
    ),
  });

  const calculatedMoney = (id: RevolvingFundItemColumnId): ModuleDataEntryColumn<RevolvingFundItem> => ({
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
          value={row.disbursementType || row.disbursementType || row.type}
          readOnly={isReadonly}
          options={disbursementTypeOptions}
          placeholder=""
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
            const selectedOption = disbursementTypeOptions.find(
              (opt) => opt.value === value || opt.name === value || opt.label === value,
            );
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
          placeholder=""
          value={row.particulars}
          textareaId={`${context.fieldId}-dialog`}
          onChange={(value) => updateItem(row.id, { particulars: value })}
        />
      ),
    },
    amount: money("amount", (row, value) =>
      updateItem(row.id, {
        amount: value,
        ...calculateRevolvingFundItemTaxFields(value, row.vatType, row.ewtCode, taxCodes, row.atcTreatment),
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
          placeholder=""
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
            const autoFill = getRevolvingFundSupplierAutoFill(selectedSupplier, row, {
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
    vatType: {
      ...dropdown("vatType", vatOptions),
      renderCell: (row, _index, context) => (
        <ModuleDataEntryDropdownCell
          id={context.fieldId}
          name={context.fieldName}
          value={row.vatType}
          readOnly={isReadonly}
          options={vatOptions}
          placeholder=""
          searchPlaceholder="Search VAT Type"
          onOpen={onTaxLookupOpen}
          onChange={(value) =>
            updateItem(row.id, {
              vatType: value,
              vatTypeId: findUniquePurchaseInputVatTaxId(taxCodes, value) ?? "",
              ...calculateRevolvingFundItemTaxFields(row.amount, value, row.ewtCode, taxCodes, row.atcTreatment),
            })
          }
        />
      ),
    },
    // Gross Amount is computed from the entered Amount by the EWT treatment (equal under Inclusive, grossed up under Gross Up).
    grossAmount: calculatedMoney("grossAmount"),
    vatPercent: calculatedMoney("vatPercent"),
    netAmount: calculatedMoney("netAmount"),
    vatAmount: calculatedMoney("vatAmount"),
    date: text("date", "date"),
    atcTreatment: {
      ...dropdown("atcTreatment", AtcTreatmentSelectionOptions),
      renderCell: (row, _index, context) => (
        <ModuleDataEntryDropdownCell
          id={context.fieldId}
          name={context.fieldName}
          value={row.atcTreatment === "None" ? "" : row.atcTreatment ?? ""}
          readOnly={isReadonly}
          options={AtcTreatmentSelectionOptions}
          isSearchable={false}
          menuMinWidth={140}
          placeholder=""
          onChange={(value) => updateItem(row.id, value === "Inclusive" || value === "Gross Up"
            ? { atcTreatment: value }
            : { atcTreatment: "None", ewtCode: "", ewtTaxId: "" })}
        />
      ),
    },
    ewtCode: {
      ...dropdown("ewtCode", ewtOptions),
      renderCell: (row, _index, context) => (
        <ModuleDataEntryDropdownCell
          id={context.fieldId}
          name={context.fieldName}
          value={row.ewtCode}
          readOnly={isReadonly}
          disabled={!row.atcTreatment || row.atcTreatment === "None"}
          options={ewtOptions}
          optionViewToggle
          placeholder=""
          searchPlaceholder="Search ATC name, code, rate, or description"
          onOpen={onTaxLookupOpen}
          onChange={(value) => {
            if (!row.atcTreatment || row.atcTreatment === "None") return;
            updateItem(row.id, {
              ewtCode: value,
              ewtTaxId: (() => {
                const matches = taxCodes.filter((tax) => ["EWT", "CWT", "FWT", "WVAT"].includes(tax.taxType.toUpperCase()) &&
                  [tax.taxCode, tax.officialAtcCode, tax.atc].some((code) => code?.toUpperCase() === value.toUpperCase()));
                return matches.length === 1 ? matches[0].id : "";
              })(),
              ...calculateRevolvingFundItemTaxFields(row.amount, row.vatType, value, taxCodes, row.atcTreatment),
            });
          }}
        />
      ),
    },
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
          readOnly={isReadonly}
          options={responsibilityCenterOptions}
          placeholder=""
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
    supplierCode: {
      header: columnLabels.supplierCode,
      id: "supplierCode",
      width: columnWidths.supplierCode,
      widthClassName: "w-auto",
      renderCell: (row) => <ModuleDataEntryReadonlyCell value={row.supplierCode} />,
    },
    type: text("type"),
  };
}

export function createRevolvingFundAccountingColumns(
  labels: Record<RevolvingFundAccountingColumnId, string>,
  widths: Record<RevolvingFundAccountingColumnId, number>,
): Record<RevolvingFundAccountingColumnId, ModuleDataEntryColumn<RevolvingFundAccountingEntry>> {
  const column = (id: RevolvingFundAccountingColumnId): ModuleDataEntryColumn<RevolvingFundAccountingEntry> => ({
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
            : id === "accountCode" && isRevolvingFundCashEntry(row)
              ? ""
              : id === "debit" || id === "credit"
                ? formatRevolvingFundAmount(Number(row[id]))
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
          placeholder=""
          value={row.particulars}
          textareaId={`${context.fieldId}-dialog`}
          onChange={() => undefined}
        />
      ),
    },
  };
}
