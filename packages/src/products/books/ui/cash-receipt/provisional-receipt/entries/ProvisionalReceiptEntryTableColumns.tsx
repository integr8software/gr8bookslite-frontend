import {
  calculateProvisionalReceiptCwtAmount,
  calculateProvisionalReceiptGrossReceiptFromTotalReceived,
  calculateProvisionalReceiptNetOfVat,
  calculateProvisionalReceiptTotalReceived,
  calculateProvisionalReceiptVatAmount,
} from "@gr8books/frontend/products/books/data/cash-receipt/provisional-receipt/ProvisionalReceiptData";
import type { ProvisionalReceiptLineEntry } from "@gr8books/frontend/products/books/types/cash-receipt/provisional-receipt/ProvisionalReceiptTypes";
import {
  ProvisionalReceiptAccountingProtectedColumnIds,
  ProvisionalReceiptCollectionProtectedColumnIds,
  type ProvisionalReceiptAccountingColumnId,
  type ProvisionalReceiptCollectionColumnId,
} from "@gr8books/frontend/products/books/constants/cash-receipt/provisional-receipt/ProvisionalReceiptEntryColumns";
import type { ModuleDataEntryCellContext, ModuleDataEntryColumn } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import type { TaxDefaultAccountOption } from "@gr8books/frontend/shared/types/tax/TaxTypes";
import { getReceiptOutputVatSelection, getReceiptOutputVatUpdate } from "@gr8books/frontend/products/books/data/cash-receipt/provisional-receipt/ProvisionalReceiptData";
import type { AlphanumericTaxCode } from "@gr8books/frontend/shared/types/tax/AlphanumericTaxCodeTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import type { CollectionTypeLookupOption } from "@gr8books/frontend/products/books/types/financial-maintenance/collection-type/CollectionTypeLookupTypes";
import { ModuleDataEntryInputCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryInputCell";
import { ModuleDataEntryReadonlyCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryReadonlyCell";
import { ModuleDataEntryRemarksCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryRemarksCell";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppLookupDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppLookupDropdown";
import { parsePercentage } from "@gr8books/frontend/shared/data/tax/TaxData";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import {
  ProvisionalReceiptEntryAmountInput,
  ProvisionalReceiptEntryDropdown,
  ProvisionalReceiptEntryInput,
  ProvisionalReceiptEntryReadOnlyAmount,
} from "@gr8books/frontend/products/books/ui/cash-receipt/provisional-receipt/entries/ProvisionalReceiptEntryCellControls";

type UpdateProvisionalReceiptEntry = (rowId: string, updates: Partial<ProvisionalReceiptLineEntry>) => void;

export function createProvisionalReceiptCollectionColumns(
  isReadonly: boolean,
  onUpdateEntry: UpdateProvisionalReceiptEntry,
  columnOrder: ProvisionalReceiptCollectionColumnId[],
  visibleColumnIds: readonly ProvisionalReceiptCollectionColumnId[],
  columnLabels: Record<ProvisionalReceiptCollectionColumnId, string>,
  columnWidths: Record<ProvisionalReceiptCollectionColumnId, number>,
  collectionTypeOptions: CollectionTypeLookupOption[],
  vatTypeOptions: AppAdvancedDropdownOption[],
  cwtCodeOptions: AppAdvancedDropdownOption[],
  vatTaxes: TaxDefaultAccountOption[],
  cwtCodes: AlphanumericTaxCode[],
  partyOptions: AppAdvancedDropdownOption[],
  responsibilityCenterOptions: AppAdvancedDropdownOption[],
  responsibilityCenterEmptyMessage: string,
  onAddParty?: () => void,
  onAddCollectionType?: (rowId: string) => void,
  onAddResponsibilityCenter?: (rowId: string) => void,
): ModuleDataEntryColumn<ProvisionalReceiptLineEntry>[] {
  return columnOrder
    .filter((columnId) => visibleColumnIds.includes(columnId) && columnId !== "partyCode")
    .map((columnId) => ({
      header: columnLabels[columnId],
      id: columnId,
      isRemovable: !ProvisionalReceiptCollectionProtectedColumnIds.has(columnId),
      width: columnWidths[columnId],
      widthClassName: "",
      widthMode: "fixed",
      renderCell: (row, _rowIndex, context) => renderCollectionCell(row, columnId, context, isReadonly, onUpdateEntry, collectionTypeOptions, vatTypeOptions, cwtCodeOptions, vatTaxes, cwtCodes, partyOptions, responsibilityCenterOptions, responsibilityCenterEmptyMessage, onAddParty, onAddCollectionType, onAddResponsibilityCenter),
    }));
}

export function createProvisionalReceiptAccountingColumns(
  isReadonly: boolean,
  onUpdateEntry: UpdateProvisionalReceiptEntry,
  columnOrder: ProvisionalReceiptAccountingColumnId[],
  visibleColumnIds: readonly ProvisionalReceiptAccountingColumnId[],
  columnLabels: Record<ProvisionalReceiptAccountingColumnId, string>,
  columnWidths: Record<ProvisionalReceiptAccountingColumnId, number>,
  partyOptions: AppAdvancedDropdownOption[],
): ModuleDataEntryColumn<ProvisionalReceiptLineEntry>[] {
  return columnOrder
    .filter((columnId) => visibleColumnIds.includes(columnId))
    .map((columnId) => ({
      header: columnLabels[columnId],
      id: columnId,
      isRemovable: !ProvisionalReceiptAccountingProtectedColumnIds.has(columnId),
      width: columnWidths[columnId],
      widthClassName: "",
      widthMode: "fixed",
      renderCell: (row, _rowIndex, context) => renderAccountingCell(row, columnId, context, isReadonly, onUpdateEntry, partyOptions),
    }));
}

function renderCollectionCell(
  row: ProvisionalReceiptLineEntry,
  columnId: ProvisionalReceiptCollectionColumnId,
  context: ModuleDataEntryCellContext,
  isReadonly: boolean,
  onUpdateEntry: UpdateProvisionalReceiptEntry,
  collectionTypeOptions: CollectionTypeLookupOption[],
  vatTypeOptions: AppAdvancedDropdownOption[],
  cwtCodeOptions: AppAdvancedDropdownOption[],
  vatTaxes: TaxDefaultAccountOption[],
  cwtCodes: AlphanumericTaxCode[],
  partyOptions: AppAdvancedDropdownOption[],
  responsibilityCenterOptions: AppAdvancedDropdownOption[],
  responsibilityCenterEmptyMessage: string,
  onAddParty?: () => void,
  onAddCollectionType?: (rowId: string) => void,
  onAddResponsibilityCenter?: (rowId: string) => void,
) {
  switch (columnId) {
    case "collectionType":
      return (
        <ProvisionalReceiptEntryDropdown
          addAction={!isReadonly && onAddCollectionType ? { label: "Add Collection Type", onClick: () => onAddCollectionType(row.id) } : undefined}
          options={collectionTypeOptions}
          placeholder=""
          readOnly={isReadonly}
          value={row.collectionType}
          onChange={(collectionType) => {
            const account = collectionTypeOptions.find((option) => option.value === collectionType);
            onUpdateEntry(row.id, {
              collectionType,
              accountCode: account?.accountCode ?? "",
              accountTitle: account?.accountTitle ?? "",
            });
          }}
        />
      );
    case "grossReceipt":
      return (
        <ProvisionalReceiptEntryAmountInput
          value={row.grossReceipt}
          readOnly={isReadonly}
          onValueChange={(grossReceipt) => onUpdateEntry(row.id, { grossReceipt })}
        />
      );
    case "netOfVat":
      return <ProvisionalReceiptEntryReadOnlyAmount value={calculateProvisionalReceiptNetOfVat(row)} />;
    case "vatType": {
      const selection = getReceiptOutputVatSelection(vatTaxes, row.vatType, row.vatPercent);
      const options = selection && !vatTypeOptions.some((option) => option.value === selection)
        ? [{ name: row.vatType, value: selection }, ...vatTypeOptions]
        : vatTypeOptions;
      return (
        <ProvisionalReceiptEntryDropdown
          options={options}
          placeholder=""
          readOnly={isReadonly}
          value={selection}
          onChange={(sourceKey) => onUpdateEntry(row.id, getReceiptOutputVatUpdate(vatTaxes, sourceKey))}
        />
      );
    }
    case "vatPercent":
      return <ModuleDataEntryReadonlyCell align="right" value={row.vatType ? `${parsePercentage(row.vatPercent)}%` : ""} />;
    case "vatAmount":
      return <ProvisionalReceiptEntryReadOnlyAmount value={calculateProvisionalReceiptVatAmount(row)} />;
    case "cwtCode":
      return (
        <ProvisionalReceiptEntryDropdown
          optionViewToggle
          options={cwtCodeOptions}
          placeholder=""
          readOnly={isReadonly}
          value={row.cwtCode}
          onChange={(cwtCode) => onUpdateEntry(row.id, { cwtCode, cwtPercent: String(parsePercentage(cwtCodes.find((tax) => (tax.officialAtcCode || tax.taxCode) === cwtCode)?.taxRate ?? "0")) })}
        />
      );
    case "cwtPercent":
      return <ModuleDataEntryReadonlyCell align="right" value={row.cwtCode ? `${parsePercentage(row.cwtPercent)}%` : ""} />;
    case "cwtAmount":
      return <ProvisionalReceiptEntryReadOnlyAmount value={calculateProvisionalReceiptCwtAmount(row)} />;
    case "totalReceived":
      return (
        <ProvisionalReceiptEntryAmountInput
          value={calculateProvisionalReceiptTotalReceived(row).toFixed(2)}
          readOnly={isReadonly}
          onValueChange={(totalReceived) =>
            onUpdateEntry(row.id, {
              grossReceipt: calculateProvisionalReceiptGrossReceiptFromTotalReceived(totalReceived, row.cwtPercent),
            })
          }
        />
      );
    case "partyCode":
      return (
        <ProvisionalReceiptEntryInput
          value={row.partyCode}
          readOnly={isReadonly}
          onChange={(partyCode) => onUpdateEntry(row.id, { partyCode })}
        />
      );
    case "partyName":
      return (
        <ProvisionalReceiptPartyEntryCell
          code={row.partyCode}
          name={row.partyName || row.customerName}
          options={partyOptions}
          readOnly={isReadonly}
          onAddParty={onAddParty}
          onChange={(partyCode, partyName) => onUpdateEntry(row.id, { partyCode, partyName, customerName: partyName })}
        />
      );
    case "particulars":
      return (
        <ModuleDataEntryRemarksCell
          inputId={context.fieldId}
          inputName={context.fieldName}
          textareaId={`${context.fieldId}-dialog`}
          dialogTitle="Particulars"
          placeholder=""
          value={row.particulars}
          isReadonly={isReadonly}
          onChange={(particulars) => onUpdateEntry(row.id, { particulars })}
        />
      );
    case "responsibilityCenter":
      return (
        <ProvisionalReceiptResponsibilityCenterEntryCell
          onAdd={!isReadonly && onAddResponsibilityCenter ? () => onAddResponsibilityCenter(row.id) : undefined}
          options={responsibilityCenterOptions}
          emptyMessage={responsibilityCenterEmptyMessage}
          value={row.responsibilityCenter}
          readOnly={isReadonly}
          onChange={(responsibilityCenter) => onUpdateEntry(row.id, { responsibilityCenter })}
        />
      );
    case "checkNo":
      return <ModuleDataEntryInputCell id={context.fieldId} name={context.fieldName} value={row.checkNo} readOnly={isReadonly} onChange={(checkNo) => onUpdateEntry(row.id, { checkNo })} />;
    case "checkDate":
      return <ModuleDataEntryInputCell formattedDate id={context.fieldId} name={context.fieldName} type="date" value={row.checkDate} readOnly={isReadonly} onChange={(checkDate) => onUpdateEntry(row.id, { checkDate })} />;
    case "referenceNo":
      return <ModuleDataEntryReadonlyCell value={row.referenceNo} />;
  }
}

function renderAccountingCell(
  row: ProvisionalReceiptLineEntry,
  columnId: ProvisionalReceiptAccountingColumnId,
  context: ModuleDataEntryCellContext,
  isReadonly: boolean,
  onUpdateEntry: UpdateProvisionalReceiptEntry,
  partyOptions: AppAdvancedDropdownOption[],
) {
  switch (columnId) {
    case "accountCode":
      return (
        <ProvisionalReceiptEntryInput
          value={row.accountCode}
          readOnly={isReadonly}
          onChange={(accountCode) => onUpdateEntry(row.id, { accountCode })}
        />
      );
    case "accountTitle":
      return (
        <ProvisionalReceiptEntryInput
          value={row.accountTitle}
          readOnly={isReadonly}
          onChange={(accountTitle) => onUpdateEntry(row.id, { accountTitle })}
        />
      );
    case "partyName":
      return (
        <ProvisionalReceiptPartyEntryCell
          code={row.partyCode}
          name={row.partyName || row.customerName}
          options={partyOptions}
          readOnly={isReadonly}
          onChange={(partyCode, partyName) => onUpdateEntry(row.id, { partyCode, partyName, customerName: partyName })}
        />
      );
    case "particulars":
      return (
        <ModuleDataEntryRemarksCell
          inputId={context.fieldId}
          inputName={context.fieldName}
          textareaId={`${context.fieldId}-dialog`}
          dialogTitle="Particulars"
          placeholder=""
          value={row.particulars}
          isReadonly={isReadonly}
          onChange={(particulars) => onUpdateEntry(row.id, { particulars })}
        />
      );
    case "debit":
      return <ProvisionalReceiptEntryReadOnlyAmount hideZero value={parseMoneyNumberInput(row.debit)} />;
    case "credit":
      return <ProvisionalReceiptEntryReadOnlyAmount hideZero value={parseMoneyNumberInput(row.credit)} />;
  }
}

function ProvisionalReceiptPartyEntryCell({
  code,
  name,
  options,
  readOnly,
  onAddParty,
  onChange,
}: {
  code: string;
  name: string;
  options: AppAdvancedDropdownOption[];
  readOnly: boolean;
  onAddParty?: () => void;
  onChange: (code: string, name: string) => void;
}) {
  const selectedOptions = code && !options.some((option) => option.value === code)
    ? [{ name: name || code, value: code, label: code }, ...options]
    : options;

  return (
    <AppLookupDropdown
      className="min-w-40 [&_.app-advanced-dropdown-control]:h-10 [&_.app-advanced-dropdown-control]:rounded-none [&_.app-advanced-dropdown-control]:border-0 [&_.app-advanced-dropdown-control]:bg-transparent [&_.app-advanced-dropdown-control]:shadow-none"
      value={code}
      options={selectedOptions}
      placeholder=""
      searchPlaceholder="Search party"
      readOnly={readOnly}
      addAction={!readOnly && onAddParty ? { label: "Add Party Name", onClick: onAddParty } : undefined}
      onChange={onChange}
    />
  );
}

function ProvisionalReceiptResponsibilityCenterEntryCell({
  onAdd,
  emptyMessage,
  options,
  readOnly,
  value,
  onChange,
}: {
  onAdd?: () => void;
  emptyMessage: string;
  options: AppAdvancedDropdownOption[];
  readOnly: boolean;
  value: string;
  onChange: (value: string) => void;
}) {
  const selectedOptions = value && !options.some((option) => option.value === value)
    ? [{ name: value, value }, ...options]
    : options;

  return (
    <AppAdvancedDropdown
      addAction={!readOnly && onAdd ? { label: "Add Responsibility Center", onClick: onAdd } : undefined}
      className="min-w-40 [&_.app-advanced-dropdown-control]:rounded-none"
      emptyMessage={emptyMessage}
      value={value}
      options={selectedOptions}
      placeholder=""
      readOnly={readOnly}
      onChange={(nextValue) => onChange(String(nextValue))}
    />
  );
}
