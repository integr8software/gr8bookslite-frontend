import {
  calculateAcknowledgementReceiptCwtAmount,
  calculateAcknowledgementReceiptNetOfVat,
  calculateAcknowledgementReceiptTotalReceived,
  calculateAcknowledgementReceiptVatAmount,
  AcknowledgementReceiptCollectionTypeOptions,
  AcknowledgementReceiptCwtCodeOptions,
  AcknowledgementReceiptVatTypeOptions,
} from "@gr8books/books/data/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptData";
import type { AcknowledgementReceiptLineEntry } from "@gr8books/books/types/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptTypes";
import {
  AcknowledgementReceiptAccountingProtectedColumnIds,
  AcknowledgementReceiptCollectionProtectedColumnIds,
  type AcknowledgementReceiptAccountingColumnId,
  type AcknowledgementReceiptCollectionColumnId,
} from "@gr8books/books/constants/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptEntryColumns";
import type { ModuleDataEntryColumn } from "@gr8books/books/ui/editable-entry-tables/ModuleDataEntry";
import type { AppAdvancedDropdownOption } from "@gr8books/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import { AppAdvancedDropdown } from "@gr8books/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppLookupDropdown } from "@gr8books/shared/ui/form-controls/advanced-dropdown/AppLookupDropdown";
import { parseMoneyNumberInput } from "@gr8books/shared/utils/money.util";
import {
  AcknowledgementReceiptEntryAmountInput,
  AcknowledgementReceiptEntryDropdown,
  AcknowledgementReceiptEntryInput,
  AcknowledgementReceiptEntryPercentInput,
  AcknowledgementReceiptEntryReadOnlyAmount,
} from "@gr8books/books/ui/cash-receipt/acknowledgement-receipt/entries/AcknowledgementReceiptEntryCellControls";

type UpdateAcknowledgementReceiptEntry = (rowId: string, updates: Partial<AcknowledgementReceiptLineEntry>) => void;

export function createAcknowledgementReceiptCollectionColumns(
  isReadonly: boolean,
  onUpdateEntry: UpdateAcknowledgementReceiptEntry,
  columnOrder: AcknowledgementReceiptCollectionColumnId[],
  visibleColumnIds: readonly AcknowledgementReceiptCollectionColumnId[],
  columnLabels: Record<AcknowledgementReceiptCollectionColumnId, string>,
  columnWidths: Record<AcknowledgementReceiptCollectionColumnId, number>,
  partyOptions: AppAdvancedDropdownOption[],
  responsibilityCenterOptions: AppAdvancedDropdownOption[],
  responsibilityCenterEmptyMessage: string,
  onAddParty?: () => void,
): ModuleDataEntryColumn<AcknowledgementReceiptLineEntry>[] {
  return columnOrder
    .filter((columnId) => visibleColumnIds.includes(columnId) && columnId !== "partyCode")
    .map((columnId) => ({
      header: columnLabels[columnId],
      id: columnId,
      isRemovable: !AcknowledgementReceiptCollectionProtectedColumnIds.has(columnId),
      width: columnWidths[columnId],
      widthClassName: "",
      widthMode: "fixed",
      renderCell: (row) => renderCollectionCell(row, columnId, isReadonly, onUpdateEntry, partyOptions, responsibilityCenterOptions, responsibilityCenterEmptyMessage, onAddParty),
    }));
}

export function createAcknowledgementReceiptAccountingColumns(
  isReadonly: boolean,
  onUpdateEntry: UpdateAcknowledgementReceiptEntry,
  columnOrder: AcknowledgementReceiptAccountingColumnId[],
  visibleColumnIds: readonly AcknowledgementReceiptAccountingColumnId[],
  columnLabels: Record<AcknowledgementReceiptAccountingColumnId, string>,
  columnWidths: Record<AcknowledgementReceiptAccountingColumnId, number>,
  partyOptions: AppAdvancedDropdownOption[],
  responsibilityCenterOptions: AppAdvancedDropdownOption[],
  responsibilityCenterEmptyMessage: string,
): ModuleDataEntryColumn<AcknowledgementReceiptLineEntry>[] {
  return columnOrder
    .filter((columnId) => visibleColumnIds.includes(columnId) && columnId !== "partyCode")
    .map((columnId) => ({
      header: columnLabels[columnId],
      id: columnId,
      isRemovable: !AcknowledgementReceiptAccountingProtectedColumnIds.has(columnId),
      width: columnWidths[columnId],
      widthClassName: "",
      widthMode: "fixed",
      renderCell: (row) => renderAccountingCell(row, columnId, isReadonly, onUpdateEntry, partyOptions, responsibilityCenterOptions, responsibilityCenterEmptyMessage),
    }));
}

function renderCollectionCell(
  row: AcknowledgementReceiptLineEntry,
  columnId: AcknowledgementReceiptCollectionColumnId,
  isReadonly: boolean,
  onUpdateEntry: UpdateAcknowledgementReceiptEntry,
  partyOptions: AppAdvancedDropdownOption[],
  responsibilityCenterOptions: AppAdvancedDropdownOption[],
  responsibilityCenterEmptyMessage: string,
  onAddParty?: () => void,
) {
  switch (columnId) {
    case "collectionType":
      return (
        <AcknowledgementReceiptEntryDropdown
          options={AcknowledgementReceiptCollectionTypeOptions}
          placeholder=""
          readOnly={isReadonly}
          value={row.collectionType}
          onChange={(collectionType) => onUpdateEntry(row.id, { collectionType })}
        />
      );
    case "grossReceipt":
      return (
        <AcknowledgementReceiptEntryAmountInput
          value={row.grossReceipt}
          readOnly={isReadonly}
          onValueChange={(grossReceipt) => onUpdateEntry(row.id, { grossReceipt })}
        />
      );
    case "netOfVat":
      return <AcknowledgementReceiptEntryReadOnlyAmount value={calculateAcknowledgementReceiptNetOfVat(row)} />;
    case "vatType":
      return (
        <AcknowledgementReceiptEntryDropdown
          options={AcknowledgementReceiptVatTypeOptions}
          placeholder=""
          readOnly={isReadonly}
          value={row.vatType}
          onChange={(vatType) => onUpdateEntry(row.id, { vatType })}
        />
      );
    case "vatPercent":
      return (
        <AcknowledgementReceiptEntryPercentInput
          value={row.vatPercent}
          readOnly={isReadonly}
          onValueChange={(vatPercent) => onUpdateEntry(row.id, { vatPercent })}
        />
      );
    case "vatAmount":
      return <AcknowledgementReceiptEntryReadOnlyAmount value={calculateAcknowledgementReceiptVatAmount(row)} />;
    case "cwtCode":
      return (
        <AcknowledgementReceiptEntryDropdown
          options={AcknowledgementReceiptCwtCodeOptions}
          placeholder=""
          readOnly={isReadonly}
          value={row.cwtCode}
          onChange={(cwtCode) => onUpdateEntry(row.id, { cwtCode })}
        />
      );
    case "cwtPercent":
      return (
        <AcknowledgementReceiptEntryPercentInput
          value={row.cwtPercent}
          readOnly={isReadonly}
          onValueChange={(cwtPercent) => onUpdateEntry(row.id, { cwtPercent })}
        />
      );
    case "cwtAmount":
      return <AcknowledgementReceiptEntryReadOnlyAmount value={calculateAcknowledgementReceiptCwtAmount(row)} />;
    case "totalReceived":
      return <AcknowledgementReceiptEntryReadOnlyAmount value={calculateAcknowledgementReceiptTotalReceived(row)} />;
    case "partyCode":
      return (
        <AcknowledgementReceiptEntryInput
          value={row.partyCode}
          readOnly={isReadonly}
          onChange={(partyCode) => onUpdateEntry(row.id, { partyCode })}
        />
      );
    case "partyName":
      return (
        <AcknowledgementReceiptPartyEntryCell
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
        <AcknowledgementReceiptEntryInput
          value={row.particulars}
          readOnly={isReadonly}
          onChange={(particulars) => onUpdateEntry(row.id, { particulars })}
        />
      );
    case "responsibilityCenter":
      return (
        <AcknowledgementReceiptResponsibilityCenterEntryCell
          options={responsibilityCenterOptions}
          emptyMessage={responsibilityCenterEmptyMessage}
          value={row.responsibilityCenter}
          readOnly={isReadonly}
          onChange={(responsibilityCenter) => onUpdateEntry(row.id, { responsibilityCenter })}
        />
      );
    case "referenceNo":
      return (
        <AcknowledgementReceiptEntryInput
          value={row.referenceNo}
          readOnly={isReadonly}
          onChange={(referenceNo) => onUpdateEntry(row.id, { referenceNo })}
        />
      );
  }
}

function renderAccountingCell(
  row: AcknowledgementReceiptLineEntry,
  columnId: AcknowledgementReceiptAccountingColumnId,
  isReadonly: boolean,
  onUpdateEntry: UpdateAcknowledgementReceiptEntry,
  partyOptions: AppAdvancedDropdownOption[],
  responsibilityCenterOptions: AppAdvancedDropdownOption[],
  responsibilityCenterEmptyMessage: string,
) {
  switch (columnId) {
    case "accountCode":
      return (
        <AcknowledgementReceiptEntryInput
          value={row.accountCode}
          readOnly={isReadonly}
          onChange={(accountCode) => onUpdateEntry(row.id, { accountCode })}
        />
      );
    case "accountTitle":
      return (
        <AcknowledgementReceiptEntryInput
          value={row.accountTitle}
          readOnly={isReadonly}
          onChange={(accountTitle) => onUpdateEntry(row.id, { accountTitle })}
        />
      );
    case "partyCode":
      return (
        <AcknowledgementReceiptEntryInput
          value={row.partyCode}
          readOnly={isReadonly}
          onChange={(partyCode) => onUpdateEntry(row.id, { partyCode })}
        />
      );
    case "partyName":
      return (
        <AcknowledgementReceiptPartyEntryCell
          code={row.partyCode}
          name={row.partyName || row.customerName}
          options={partyOptions}
          readOnly={isReadonly}
          onChange={(partyCode, partyName) => onUpdateEntry(row.id, { partyCode, partyName, customerName: partyName })}
        />
      );
    case "particulars":
      return (
        <AcknowledgementReceiptEntryInput
          value={row.particulars}
          readOnly={isReadonly}
          onChange={(particulars) => onUpdateEntry(row.id, { particulars })}
        />
      );
    case "vatType":
      return (
        <AcknowledgementReceiptEntryInput
          value={row.vatType}
          readOnly={isReadonly}
          onChange={(vatType) => onUpdateEntry(row.id, { vatType })}
        />
      );
    case "cwtCode":
      return (
        <AcknowledgementReceiptEntryInput
          value={row.cwtCode}
          readOnly={isReadonly}
          onChange={(cwtCode) => onUpdateEntry(row.id, { cwtCode })}
        />
      );
    case "responsibilityCenter":
      return (
        <AcknowledgementReceiptResponsibilityCenterEntryCell
          options={responsibilityCenterOptions}
          emptyMessage={responsibilityCenterEmptyMessage}
          value={row.responsibilityCenter}
          readOnly={isReadonly}
          onChange={(responsibilityCenter) => onUpdateEntry(row.id, { responsibilityCenter })}
        />
      );
    case "referenceNo":
      return (
        <AcknowledgementReceiptEntryInput
          value={row.referenceNo}
          readOnly={isReadonly}
          onChange={(referenceNo) => onUpdateEntry(row.id, { referenceNo })}
        />
      );
    case "debit":
      return <AcknowledgementReceiptEntryReadOnlyAmount value={parseMoneyNumberInput(row.debit)} />;
    case "credit":
      return <AcknowledgementReceiptEntryReadOnlyAmount value={parseMoneyNumberInput(row.credit)} />;
  }
}

function AcknowledgementReceiptPartyEntryCell({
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

function AcknowledgementReceiptResponsibilityCenterEntryCell({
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
