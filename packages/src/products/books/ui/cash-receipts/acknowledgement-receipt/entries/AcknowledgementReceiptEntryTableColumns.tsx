import {
  calculateAcknowledgementReceiptCwtAmount,
  calculateAcknowledgementReceiptGrossReceiptFromTotalReceived,
  calculateAcknowledgementReceiptNetOfVat,
  calculateAcknowledgementReceiptTotalReceived,
  calculateAcknowledgementReceiptVatAmount,
} from "@gr8books/frontend/products/books/data/cash-receipts/acknowledgement-receipt/AcknowledgementReceiptData";
import type { AcknowledgementReceiptLineEntry } from "@gr8books/frontend/products/books/types/cash-receipts/acknowledgement-receipt/AcknowledgementReceiptTypes";
import {
  AcknowledgementReceiptAccountingProtectedColumnIds,
  AcknowledgementReceiptCollectionProtectedColumnIds,
  type AcknowledgementReceiptAccountingColumnId,
  type AcknowledgementReceiptCollectionColumnId,
} from "@gr8books/frontend/products/books/constants/cash-receipts/acknowledgement-receipt/AcknowledgementReceiptEntryColumns";
import type { ModuleDataEntryCellContext, ModuleDataEntryColumn } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import type { TaxDefaultAccountOption } from "@gr8books/frontend/shared/types/tax/TaxTypes";
import { getReceiptOutputVatSelection, getReceiptOutputVatUpdate } from "@gr8books/frontend/products/books/data/cash-receipts/acknowledgement-receipt/AcknowledgementReceiptData";
import type { AlphanumericTaxCode } from "@gr8books/frontend/shared/types/tax/AlphanumericTaxCodeTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import type { CollectionTypeLookupOption } from "@gr8books/frontend/products/books/types/financial-setup/collection-types/CollectionTypeLookupTypes";
import { ModuleDataEntryInputCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryInputCell";
import { ModuleDataEntryReadonlyCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryReadonlyCell";
import { ModuleDataEntryRemarksCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryRemarksCell";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppLookupDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppLookupDropdown";
import { parsePercentage } from "@gr8books/frontend/shared/data/tax/TaxData";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import {
  AcknowledgementReceiptEntryAmountInput,
  AcknowledgementReceiptEntryDropdown,
  AcknowledgementReceiptEntryInput,
  AcknowledgementReceiptEntryReadOnlyAmount,
} from "@gr8books/frontend/products/books/ui/cash-receipts/acknowledgement-receipt/entries/AcknowledgementReceiptEntryCellControls";

type UpdateAcknowledgementReceiptEntry = (rowId: string, updates: Partial<AcknowledgementReceiptLineEntry>) => void;

export function createAcknowledgementReceiptCollectionColumns(
  isReadonly: boolean,
  onUpdateEntry: UpdateAcknowledgementReceiptEntry,
  columnOrder: AcknowledgementReceiptCollectionColumnId[],
  visibleColumnIds: readonly AcknowledgementReceiptCollectionColumnId[],
  columnLabels: Record<AcknowledgementReceiptCollectionColumnId, string>,
  columnWidths: Record<AcknowledgementReceiptCollectionColumnId, number>,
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
  /** When set (copy-from receipts), only these columns stay editable. */
  editableColumnIds?: ReadonlySet<AcknowledgementReceiptCollectionColumnId>,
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
      renderCell: (row, _rowIndex, context) => renderCollectionCell(row, columnId, context, isReadonly || Boolean(editableColumnIds && !editableColumnIds.has(columnId)), onUpdateEntry, collectionTypeOptions, vatTypeOptions, cwtCodeOptions, vatTaxes, cwtCodes, partyOptions, responsibilityCenterOptions, responsibilityCenterEmptyMessage, onAddParty, onAddCollectionType, onAddResponsibilityCenter),
    }));
}

export function createAcknowledgementReceiptAccountingColumns(
  columnOrder: AcknowledgementReceiptAccountingColumnId[],
  visibleColumnIds: readonly AcknowledgementReceiptAccountingColumnId[],
  columnLabels: Record<AcknowledgementReceiptAccountingColumnId, string>,
  columnWidths: Record<AcknowledgementReceiptAccountingColumnId, number>,
): ModuleDataEntryColumn<AcknowledgementReceiptLineEntry>[] {
  return columnOrder
    .filter((columnId) => visibleColumnIds.includes(columnId))
    .map((columnId) => ({
      header: columnLabels[columnId],
      id: columnId,
      isRemovable: !AcknowledgementReceiptAccountingProtectedColumnIds.has(columnId),
      width: columnWidths[columnId],
      widthClassName: "",
      widthMode: "fixed",
      renderCell: (row) => renderAccountingCell(row, columnId),
    }));
}

function renderCollectionCell(
  row: AcknowledgementReceiptLineEntry,
  columnId: AcknowledgementReceiptCollectionColumnId,
  context: ModuleDataEntryCellContext,
  isReadonly: boolean,
  onUpdateEntry: UpdateAcknowledgementReceiptEntry,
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
      // A copied line with its own account (e.g. a Cash Advance refund, labelled with its Cash Advance Type)
      // is not a configured Collection Type, so it shows its copied label, else its account title.
      if (
        row.accountId &&
        (row.collectionType || row.accountTitle) &&
        !collectionTypeOptions.some((option) => option.value === row.collectionType)
      ) {
        return <ModuleDataEntryReadonlyCell value={row.collectionType || row.accountTitle} />;
      }
      // A locked or viewed line can carry an account that is not a Collection Type (e.g. a copied invoice's
      // receivable). The dropdown would show it as blank, so show its label instead.
      if (isReadonly && !collectionTypeOptions.some((option) => option.value === row.collectionType)) {
        return <ModuleDataEntryReadonlyCell value={row.collectionType || row.accountTitle} />;
      }
      return (
        <AcknowledgementReceiptEntryDropdown
          addAction={!isReadonly && onAddCollectionType ? { label: "Add Collection Type", onClick: () => onAddCollectionType(row.id) } : undefined}
          options={collectionTypeOptions}
          placeholder=""
          readOnly={isReadonly}
          value={row.collectionType}
          onChange={(collectionType) => {
            const account = collectionTypeOptions.find((option) => option.value === collectionType);
            // Collection Type is optional: clearing it keeps a line's own saved account (e.g. a Cash Advance refund).
            if (!collectionType && row.accountId) {
              onUpdateEntry(row.id, { collectionType: "" });
              return;
            }
            onUpdateEntry(row.id, {
              collectionType,
              accountId: "",
              accountCode: account?.accountCode ?? "",
              accountTitle: account?.accountTitle ?? "",
            });
          }}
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
    case "vatType": {
      const selection = getReceiptOutputVatSelection(vatTaxes, row.vatType, row.vatPercent);
      const options = selection && !vatTypeOptions.some((option) => option.value === selection)
        ? [{ name: row.vatType, value: selection }, ...vatTypeOptions]
        : vatTypeOptions;
      return (
        <AcknowledgementReceiptEntryDropdown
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
      return <AcknowledgementReceiptEntryReadOnlyAmount value={calculateAcknowledgementReceiptVatAmount(row)} />;
    case "cwtCode":
      return (
        <AcknowledgementReceiptEntryDropdown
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
      return <AcknowledgementReceiptEntryReadOnlyAmount value={calculateAcknowledgementReceiptCwtAmount(row)} />;
    case "totalReceived":
      return (
        <AcknowledgementReceiptEntryAmountInput
          value={calculateAcknowledgementReceiptTotalReceived(row).toFixed(2)}
          readOnly={isReadonly}
          onValueChange={(totalReceived) =>
            onUpdateEntry(row.id, {
              grossReceipt: calculateAcknowledgementReceiptGrossReceiptFromTotalReceived(totalReceived, row.cwtPercent),
            })
          }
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
        <AcknowledgementReceiptResponsibilityCenterEntryCell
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
  row: AcknowledgementReceiptLineEntry,
  columnId: AcknowledgementReceiptAccountingColumnId,
) {
  switch (columnId) {
    case "accountCode":
      return <ModuleDataEntryReadonlyCell value={row.accountCode} />;
    case "accountTitle":
      return <ModuleDataEntryReadonlyCell value={row.accountTitle} />;
    case "partyName":
      return <ModuleDataEntryReadonlyCell value={row.partyName || row.customerName} />;
    case "particulars":
      return <ModuleDataEntryReadonlyCell value={row.particulars} title={row.particulars} />;
    case "debit":
      return <AcknowledgementReceiptEntryReadOnlyAmount hideZero value={parseMoneyNumberInput(row.debit)} />;
    case "credit":
      return <AcknowledgementReceiptEntryReadOnlyAmount hideZero value={parseMoneyNumberInput(row.credit)} />;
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

function AcknowledgementReceiptResponsibilityCenterEntryCell({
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
      className="w-full min-w-0 [&_.app-advanced-dropdown-control]:h-10 [&_.app-advanced-dropdown-control]:rounded-none [&_.app-advanced-dropdown-control]:border-0 [&_.app-advanced-dropdown-control]:bg-transparent [&_.app-advanced-dropdown-control]:shadow-none"
      emptyMessage={emptyMessage}
      value={value}
      options={selectedOptions}
      placeholder=""
      readOnly={readOnly}
      onChange={(nextValue) => onChange(String(nextValue))}
    />
  );
}
