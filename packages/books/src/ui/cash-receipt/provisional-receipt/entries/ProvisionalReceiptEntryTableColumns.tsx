import {
  calculateProvisionalReceiptCwtAmount,
  calculateProvisionalReceiptNetOfVat,
  calculateProvisionalReceiptTotalReceived,
  calculateProvisionalReceiptVatAmount,
} from "@gr8books/books/data/cash-receipt/provisional-receipt/ProvisionalReceiptData";
import type { ProvisionalReceiptLineEntry } from "@gr8books/books/types/cash-receipt/provisional-receipt/ProvisionalReceiptTypes";
import {
  ProvisionalReceiptAccountingProtectedColumnIds,
  ProvisionalReceiptCollectionProtectedColumnIds,
  type ProvisionalReceiptAccountingColumnId,
  type ProvisionalReceiptCollectionColumnId,
} from "@gr8books/books/constants/cash-receipt/provisional-receipt/ProvisionalReceiptEntryColumns";
import type { ModuleDataEntryCellContext, ModuleDataEntryColumn } from "@gr8books/books/ui/editable-entry-tables/ModuleDataEntry";
import type { TaxDefaultAccountOption } from "@gr8books/shared/types/tax/TaxTypes";
import { getReceiptOutputVatSelection, getReceiptOutputVatUpdate } from "@gr8books/books/data/cash-receipt/ReceiptOutputVatData";
import type { AlphanumericTaxCode } from "@gr8books/shared/types/tax/AlphanumericTaxCodeTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import { ModuleDataEntryInputCell } from "@gr8books/books/ui/editable-entry-tables/ModuleDataEntryInputCell";
import { ModuleDataEntryRemarksCell } from "@gr8books/books/ui/editable-entry-tables/ModuleDataEntryRemarksCell";
import { AppAdvancedDropdown } from "@gr8books/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppLookupDropdown } from "@gr8books/shared/ui/form-controls/advanced-dropdown/AppLookupDropdown";
import { parsePercentage } from "@gr8books/shared/data/tax/TaxData";
import { parseMoneyNumberInput } from "@gr8books/shared/utils/money.util";
import {
  ProvisionalReceiptEntryAmountInput,
  ProvisionalReceiptEntryDropdown,
  ProvisionalReceiptEntryInput,
  ProvisionalReceiptEntryPercentInput,
  ProvisionalReceiptEntryReadOnlyAmount,
} from "@gr8books/books/ui/cash-receipt/provisional-receipt/entries/ProvisionalReceiptEntryCellControls";

type UpdateProvisionalReceiptEntry = (rowId: string, updates: Partial<ProvisionalReceiptLineEntry>) => void;

export function createProvisionalReceiptCollectionColumns(
  isReadonly: boolean,
  onUpdateEntry: UpdateProvisionalReceiptEntry,
  columnOrder: ProvisionalReceiptCollectionColumnId[],
  visibleColumnIds: readonly ProvisionalReceiptCollectionColumnId[],
  columnLabels: Record<ProvisionalReceiptCollectionColumnId, string>,
  columnWidths: Record<ProvisionalReceiptCollectionColumnId, number>,
  collectionTypeOptions: AppAdvancedDropdownOption[],
  vatTypeOptions: AppAdvancedDropdownOption[],
  cwtCodeOptions: AppAdvancedDropdownOption[],
  vatTaxes: TaxDefaultAccountOption[],
  cwtCodes: AlphanumericTaxCode[],
  partyOptions: AppAdvancedDropdownOption[],
  responsibilityCenterOptions: AppAdvancedDropdownOption[],
  responsibilityCenterEmptyMessage: string,
  onAddParty?: () => void,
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
      renderCell: (row, _rowIndex, context) => renderCollectionCell(row, columnId, context, isReadonly, onUpdateEntry, collectionTypeOptions, vatTypeOptions, cwtCodeOptions, vatTaxes, cwtCodes, partyOptions, responsibilityCenterOptions, responsibilityCenterEmptyMessage, onAddParty),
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
  responsibilityCenterOptions: AppAdvancedDropdownOption[],
  responsibilityCenterEmptyMessage: string,
): ModuleDataEntryColumn<ProvisionalReceiptLineEntry>[] {
  return columnOrder
    .filter((columnId) => visibleColumnIds.includes(columnId) && columnId !== "partyCode")
    .map((columnId) => ({
      header: columnLabels[columnId],
      id: columnId,
      isRemovable: !ProvisionalReceiptAccountingProtectedColumnIds.has(columnId),
      width: columnWidths[columnId],
      widthClassName: "",
      widthMode: "fixed",
      renderCell: (row, _rowIndex, context) => renderAccountingCell(row, columnId, context, isReadonly, onUpdateEntry, partyOptions, responsibilityCenterOptions, responsibilityCenterEmptyMessage),
    }));
}

function renderCollectionCell(
  row: ProvisionalReceiptLineEntry,
  columnId: ProvisionalReceiptCollectionColumnId,
  context: ModuleDataEntryCellContext,
  isReadonly: boolean,
  onUpdateEntry: UpdateProvisionalReceiptEntry,
  collectionTypeOptions: AppAdvancedDropdownOption[],
  vatTypeOptions: AppAdvancedDropdownOption[],
  cwtCodeOptions: AppAdvancedDropdownOption[],
  vatTaxes: TaxDefaultAccountOption[],
  cwtCodes: AlphanumericTaxCode[],
  partyOptions: AppAdvancedDropdownOption[],
  responsibilityCenterOptions: AppAdvancedDropdownOption[],
  responsibilityCenterEmptyMessage: string,
  onAddParty?: () => void,
) {
  switch (columnId) {
    case "collectionType":
      return (
        <ProvisionalReceiptEntryDropdown
          options={collectionTypeOptions}
          placeholder=""
          readOnly={isReadonly}
          value={row.collectionType}
          onChange={(collectionType) => onUpdateEntry(row.id, { collectionType })}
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
      return (
        <ProvisionalReceiptEntryPercentInput
          value={row.vatPercent}
          readOnly={isReadonly}
          onValueChange={(vatPercent) => onUpdateEntry(row.id, { vatPercent })}
        />
      );
    case "vatAmount":
      return <ProvisionalReceiptEntryReadOnlyAmount value={calculateProvisionalReceiptVatAmount(row)} />;
    case "cwtCode":
      return (
        <ProvisionalReceiptEntryDropdown
          options={cwtCodeOptions}
          placeholder=""
          readOnly={isReadonly}
          value={row.cwtCode}
          onChange={(cwtCode) => onUpdateEntry(row.id, { cwtCode, cwtPercent: String(parsePercentage(cwtCodes.find((tax) => (tax.officialAtcCode || tax.taxCode) === cwtCode)?.taxRate ?? "0")) })}
        />
      );
    case "cwtPercent":
      return (
        <ProvisionalReceiptEntryPercentInput
          value={row.cwtPercent}
          readOnly={isReadonly}
          onValueChange={(cwtPercent) => onUpdateEntry(row.id, { cwtPercent })}
        />
      );
    case "cwtAmount":
      return <ProvisionalReceiptEntryReadOnlyAmount value={calculateProvisionalReceiptCwtAmount(row)} />;
    case "totalReceived":
      return <ProvisionalReceiptEntryReadOnlyAmount value={calculateProvisionalReceiptTotalReceived(row)} />;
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
      return (
        <ProvisionalReceiptEntryInput
          value={row.referenceNo}
          readOnly={isReadonly}
          onChange={(referenceNo) => onUpdateEntry(row.id, { referenceNo })}
        />
      );
  }
}

function renderAccountingCell(
  row: ProvisionalReceiptLineEntry,
  columnId: ProvisionalReceiptAccountingColumnId,
  context: ModuleDataEntryCellContext,
  isReadonly: boolean,
  onUpdateEntry: UpdateProvisionalReceiptEntry,
  partyOptions: AppAdvancedDropdownOption[],
  responsibilityCenterOptions: AppAdvancedDropdownOption[],
  responsibilityCenterEmptyMessage: string,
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
    case "vatType":
      return (
        <ProvisionalReceiptEntryInput
          value={row.vatType}
          readOnly={isReadonly}
          onChange={(vatType) => onUpdateEntry(row.id, { vatType })}
        />
      );
    case "cwtCode":
      return (
        <ProvisionalReceiptEntryInput
          value={row.cwtCode}
          readOnly={isReadonly}
          onChange={(cwtCode) => onUpdateEntry(row.id, { cwtCode })}
        />
      );
    case "responsibilityCenter":
      return (
        <ProvisionalReceiptResponsibilityCenterEntryCell
          options={responsibilityCenterOptions}
          emptyMessage={responsibilityCenterEmptyMessage}
          value={row.responsibilityCenter}
          readOnly={isReadonly}
          onChange={(responsibilityCenter) => onUpdateEntry(row.id, { responsibilityCenter })}
        />
      );
    case "referenceNo":
      return (
        <ProvisionalReceiptEntryInput
          value={row.referenceNo}
          readOnly={isReadonly}
          onChange={(referenceNo) => onUpdateEntry(row.id, { referenceNo })}
        />
      );
    case "debit":
      return <ProvisionalReceiptEntryReadOnlyAmount value={parseMoneyNumberInput(row.debit)} />;
    case "credit":
      return <ProvisionalReceiptEntryReadOnlyAmount value={parseMoneyNumberInput(row.credit)} />;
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
      className="min-w-40 [&_.app-advanced-dropdown-control]:rounded-none"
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
  emptyMessage,
  options,
  readOnly,
  value,
  onChange,
}: {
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
