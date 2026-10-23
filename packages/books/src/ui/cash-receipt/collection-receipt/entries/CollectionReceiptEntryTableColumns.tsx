import {
  calculateCollectionReceiptCwtAmount,
  calculateCollectionReceiptNetOfVat,
  calculateCollectionReceiptTotalReceived,
  calculateCollectionReceiptVatAmount,
  CollectionReceiptCollectionTypeOptions,
  CollectionReceiptCwtCodeOptions,
  CollectionReceiptVatTypeOptions,
} from "@gr8books/books/data/cash-receipt/collection-receipt/CollectionReceiptData";
import type { CollectionReceiptLineEntry } from "@gr8books/books/types/cash-receipt/collection-receipt/CollectionReceiptTypes";
import {
  CollectionReceiptAccountingProtectedColumnIds,
  CollectionReceiptCollectionProtectedColumnIds,
  type CollectionReceiptAccountingColumnId,
  type CollectionReceiptCollectionColumnId,
} from "@gr8books/books/constants/cash-receipt/collection-receipt/CollectionReceiptEntryColumns";
import type { ModuleDataEntryColumn } from "@gr8books/books/ui/editable-entry-tables/ModuleDataEntry";
import type { AppAdvancedDropdownOption } from "@gr8books/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import { AppAdvancedDropdown } from "@gr8books/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppLookupDropdown } from "@gr8books/shared/ui/form-controls/advanced-dropdown/AppLookupDropdown";
import { parseMoneyNumberInput } from "@gr8books/shared/utils/money.util";
import {
  CollectionReceiptEntryAmountInput,
  CollectionReceiptEntryDropdown,
  CollectionReceiptEntryInput,
  CollectionReceiptEntryPercentInput,
  CollectionReceiptEntryReadOnlyAmount,
} from "@gr8books/books/ui/cash-receipt/collection-receipt/entries/CollectionReceiptEntryCellControls";

type UpdateCollectionReceiptEntry = (rowId: string, updates: Partial<CollectionReceiptLineEntry>) => void;

export function createCollectionReceiptCollectionColumns(
  isReadonly: boolean,
  onUpdateEntry: UpdateCollectionReceiptEntry,
  columnOrder: CollectionReceiptCollectionColumnId[],
  visibleColumnIds: readonly CollectionReceiptCollectionColumnId[],
  columnLabels: Record<CollectionReceiptCollectionColumnId, string>,
  columnWidths: Record<CollectionReceiptCollectionColumnId, number>,
  partyOptions: AppAdvancedDropdownOption[],
  responsibilityCenterOptions: AppAdvancedDropdownOption[],
  responsibilityCenterEmptyMessage: string,
  onAddParty?: () => void,
): ModuleDataEntryColumn<CollectionReceiptLineEntry>[] {
  return columnOrder
    .filter((columnId) => visibleColumnIds.includes(columnId) && columnId !== "partyCode")
    .map((columnId) => ({
      header: columnLabels[columnId],
      id: columnId,
      isRemovable: !CollectionReceiptCollectionProtectedColumnIds.has(columnId),
      width: columnWidths[columnId],
      widthClassName: "",
      widthMode: "fixed",
      renderCell: (row) => renderCollectionCell(row, columnId, isReadonly, onUpdateEntry, partyOptions, responsibilityCenterOptions, responsibilityCenterEmptyMessage, onAddParty),
    }));
}

export function createCollectionReceiptAccountingColumns(
  isReadonly: boolean,
  onUpdateEntry: UpdateCollectionReceiptEntry,
  columnOrder: CollectionReceiptAccountingColumnId[],
  visibleColumnIds: readonly CollectionReceiptAccountingColumnId[],
  columnLabels: Record<CollectionReceiptAccountingColumnId, string>,
  columnWidths: Record<CollectionReceiptAccountingColumnId, number>,
  partyOptions: AppAdvancedDropdownOption[],
  responsibilityCenterOptions: AppAdvancedDropdownOption[],
  responsibilityCenterEmptyMessage: string,
): ModuleDataEntryColumn<CollectionReceiptLineEntry>[] {
  return columnOrder
    .filter((columnId) => visibleColumnIds.includes(columnId) && columnId !== "partyCode")
    .map((columnId) => ({
      header: columnLabels[columnId],
      id: columnId,
      isRemovable: !CollectionReceiptAccountingProtectedColumnIds.has(columnId),
      width: columnWidths[columnId],
      widthClassName: "",
      widthMode: "fixed",
      renderCell: (row) => renderAccountingCell(row, columnId, isReadonly, onUpdateEntry, partyOptions, responsibilityCenterOptions, responsibilityCenterEmptyMessage),
    }));
}

function renderCollectionCell(
  row: CollectionReceiptLineEntry,
  columnId: CollectionReceiptCollectionColumnId,
  isReadonly: boolean,
  onUpdateEntry: UpdateCollectionReceiptEntry,
  partyOptions: AppAdvancedDropdownOption[],
  responsibilityCenterOptions: AppAdvancedDropdownOption[],
  responsibilityCenterEmptyMessage: string,
  onAddParty?: () => void,
) {
  switch (columnId) {
    case "collectionType":
      return (
        <CollectionReceiptEntryDropdown
          options={CollectionReceiptCollectionTypeOptions}
          placeholder=""
          readOnly={isReadonly}
          value={row.collectionType}
          onChange={(collectionType) => onUpdateEntry(row.id, { collectionType })}
        />
      );
    case "grossReceipt":
      return (
        <CollectionReceiptEntryAmountInput
          value={row.grossReceipt}
          readOnly={isReadonly}
          onValueChange={(grossReceipt) => onUpdateEntry(row.id, { grossReceipt })}
        />
      );
    case "netOfVat":
      return <CollectionReceiptEntryReadOnlyAmount value={calculateCollectionReceiptNetOfVat(row)} />;
    case "vatType":
      return (
        <CollectionReceiptEntryDropdown
          options={CollectionReceiptVatTypeOptions}
          placeholder=""
          readOnly={isReadonly}
          value={row.vatType}
          onChange={(vatType) => onUpdateEntry(row.id, { vatType })}
        />
      );
    case "vatPercent":
      return (
        <CollectionReceiptEntryPercentInput
          value={row.vatPercent}
          readOnly={isReadonly}
          onValueChange={(vatPercent) => onUpdateEntry(row.id, { vatPercent })}
        />
      );
    case "vatAmount":
      return <CollectionReceiptEntryReadOnlyAmount value={calculateCollectionReceiptVatAmount(row)} />;
    case "cwtCode":
      return (
        <CollectionReceiptEntryDropdown
          options={CollectionReceiptCwtCodeOptions}
          placeholder=""
          readOnly={isReadonly}
          value={row.cwtCode}
          onChange={(cwtCode) => onUpdateEntry(row.id, { cwtCode })}
        />
      );
    case "cwtPercent":
      return (
        <CollectionReceiptEntryPercentInput
          value={row.cwtPercent}
          readOnly={isReadonly}
          onValueChange={(cwtPercent) => onUpdateEntry(row.id, { cwtPercent })}
        />
      );
    case "cwtAmount":
      return <CollectionReceiptEntryReadOnlyAmount value={calculateCollectionReceiptCwtAmount(row)} />;
    case "totalReceived":
      return <CollectionReceiptEntryReadOnlyAmount value={calculateCollectionReceiptTotalReceived(row)} />;
    case "partyCode":
      return (
        <CollectionReceiptEntryInput
          value={row.partyCode}
          readOnly={isReadonly}
          onChange={(partyCode) => onUpdateEntry(row.id, { partyCode })}
        />
      );
    case "partyName":
      return (
        <CollectionReceiptPartyEntryCell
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
        <CollectionReceiptEntryInput
          value={row.particulars}
          readOnly={isReadonly}
          onChange={(particulars) => onUpdateEntry(row.id, { particulars })}
        />
      );
    case "responsibilityCenter":
      return (
        <CollectionReceiptResponsibilityCenterEntryCell
          options={responsibilityCenterOptions}
          emptyMessage={responsibilityCenterEmptyMessage}
          value={row.responsibilityCenter}
          readOnly={isReadonly}
          onChange={(responsibilityCenter) => onUpdateEntry(row.id, { responsibilityCenter })}
        />
      );
    case "referenceNo":
      return (
        <CollectionReceiptEntryInput
          value={row.referenceNo}
          readOnly={isReadonly}
          onChange={(referenceNo) => onUpdateEntry(row.id, { referenceNo })}
        />
      );
  }
}

function renderAccountingCell(
  row: CollectionReceiptLineEntry,
  columnId: CollectionReceiptAccountingColumnId,
  isReadonly: boolean,
  onUpdateEntry: UpdateCollectionReceiptEntry,
  partyOptions: AppAdvancedDropdownOption[],
  responsibilityCenterOptions: AppAdvancedDropdownOption[],
  responsibilityCenterEmptyMessage: string,
) {
  switch (columnId) {
    case "accountCode":
      return (
        <CollectionReceiptEntryInput
          value={row.accountCode}
          readOnly={isReadonly}
          onChange={(accountCode) => onUpdateEntry(row.id, { accountCode })}
        />
      );
    case "accountTitle":
      return (
        <CollectionReceiptEntryInput
          value={row.accountTitle}
          readOnly={isReadonly}
          onChange={(accountTitle) => onUpdateEntry(row.id, { accountTitle })}
        />
      );
    case "partyCode":
      return (
        <CollectionReceiptEntryInput
          value={row.partyCode}
          readOnly={isReadonly}
          onChange={(partyCode) => onUpdateEntry(row.id, { partyCode })}
        />
      );
    case "partyName":
      return (
        <CollectionReceiptPartyEntryCell
          code={row.partyCode}
          name={row.partyName || row.customerName}
          options={partyOptions}
          readOnly={isReadonly}
          onChange={(partyCode, partyName) => onUpdateEntry(row.id, { partyCode, partyName, customerName: partyName })}
        />
      );
    case "particulars":
      return (
        <CollectionReceiptEntryInput
          value={row.particulars}
          readOnly={isReadonly}
          onChange={(particulars) => onUpdateEntry(row.id, { particulars })}
        />
      );
    case "vatType":
      return (
        <CollectionReceiptEntryInput value={row.vatType} readOnly={isReadonly} onChange={(vatType) => onUpdateEntry(row.id, { vatType })} />
      );
    case "cwtCode":
      return (
        <CollectionReceiptEntryInput value={row.cwtCode} readOnly={isReadonly} onChange={(cwtCode) => onUpdateEntry(row.id, { cwtCode })} />
      );
    case "responsibilityCenter":
      return (
        <CollectionReceiptResponsibilityCenterEntryCell
          options={responsibilityCenterOptions}
          emptyMessage={responsibilityCenterEmptyMessage}
          value={row.responsibilityCenter}
          readOnly={isReadonly}
          onChange={(responsibilityCenter) => onUpdateEntry(row.id, { responsibilityCenter })}
        />
      );
    case "referenceNo":
      return (
        <CollectionReceiptEntryInput
          value={row.referenceNo}
          readOnly={isReadonly}
          onChange={(referenceNo) => onUpdateEntry(row.id, { referenceNo })}
        />
      );
    case "debit":
      return <CollectionReceiptEntryReadOnlyAmount value={parseMoneyNumberInput(row.debit)} />;
    case "credit":
      return <CollectionReceiptEntryReadOnlyAmount value={parseMoneyNumberInput(row.credit)} />;
  }
}

function CollectionReceiptPartyEntryCell({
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

function CollectionReceiptResponsibilityCenterEntryCell({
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
